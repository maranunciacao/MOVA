import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';

/**
 * Dados do MOVA em arquivos do próprio app. O sistema pode limpar localStorage e
 * IndexedDB quando falta espaço no aparelho; estes arquivos não são limpos.
 *
 * As gravações se alternam entre dois arquivos: se o app fechar no meio de uma
 * delas, o arquivo anterior continua inteiro.
 */

const FOLDER = 'mova';
const SLOTS = ['dados-a.json', 'dados-b.json'] as const;
const directory = Directory.Library;

interface Snapshot {
  revision: number;
  data: unknown;
}

let current: { revision: number; slot: number } = { revision: 0, slot: 1 };
/** Uma operação por vez, na ordem em que foram pedidas. */
let queue: Promise<unknown> = Promise.resolve();
let latestRequest = 0;

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const run = queue.then(task);
  queue = run.catch(() => {});
  return run;
}

async function listSlots(): Promise<string[]> {
  const root = await Filesystem.readdir({ path: '', directory });
  if (!root.files.some((file) => file.name === FOLDER)) return [];
  const { files } = await Filesystem.readdir({ path: FOLDER, directory });
  return files.map((file) => file.name).filter((name) => (SLOTS as readonly string[]).includes(name));
}

/** Devolve os dados salvos ou `undefined`. Rejeita se eles existem mas não podem ser lidos. */
export function readNativeStore(): Promise<unknown> {
  return enqueue(async () => {
    const names = await listSlots();
    let newest: (Snapshot & { slot: number }) | null = null;
    for (const name of names) {
      try {
        const { data } = await Filesystem.readFile({
          path: `${FOLDER}/${name}`,
          directory,
          encoding: Encoding.UTF8,
        });
        const snapshot = JSON.parse(String(data)) as Snapshot;
        if (!newest || snapshot.revision > newest.revision) {
          newest = { ...snapshot, slot: SLOTS.indexOf(name as (typeof SLOTS)[number]) };
        }
      } catch {
        // Arquivo incompleto: o outro ainda pode estar inteiro.
      }
    }
    if (!newest) {
      if (names.length > 0) throw new Error('Os dados salvos não puderam ser lidos.');
      return undefined;
    }
    current = { revision: newest.revision, slot: newest.slot };
    return newest.data;
  });
}

export function writeNativeStore(data: unknown): Promise<void> {
  latestRequest += 1;
  const request = latestRequest;
  return enqueue(async () => {
    // Uma versão mais nova já está na fila; gravar esta seria trabalho perdido.
    if (request !== latestRequest) return;
    const next = { revision: current.revision + 1, slot: 1 - current.slot };
    await Filesystem.writeFile({
      path: `${FOLDER}/${SLOTS[next.slot]}`,
      directory,
      data: JSON.stringify({ revision: next.revision, data } satisfies Snapshot),
      encoding: Encoding.UTF8,
      recursive: true,
    });
    current = next;
  });
}

export function clearNativeStore(): Promise<void> {
  latestRequest += 1;
  return enqueue(async () => {
    for (const name of await listSlots()) {
      await Filesystem.deleteFile({ path: `${FOLDER}/${name}`, directory });
    }
    current = { revision: 0, slot: 1 };
  });
}
