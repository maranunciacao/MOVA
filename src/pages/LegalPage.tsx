import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { APP_META } from '../config/appConfig';

export type LegalPageKind = 'privacidade' | 'termos';

interface LegalPageProps {
  kind: LegalPageKind;
  onBack: () => void;
  onSwitchKind: (kind: LegalPageKind) => void;
  isAuthenticated: boolean;
}

export function LegalPage({
  kind,
  onBack,
  onSwitchKind,
  isAuthenticated,
}: LegalPageProps) {
  const isPrivacy = kind === 'privacidade';

  return (
    <div className="min-h-dvh bg-[#F5EFE9] text-[#383331] pt-[calc(2rem+var(--mova-safe-top))] pb-8 px-6 sm:px-10">
      <div className="max-w-3xl mx-auto space-y-6 animate-mova-in">
        {/* Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-[12px] border border-[#E5D8D3] bg-[#FFFFFF] hover:bg-[#FAF6F2] text-sm font-medium text-[#383331] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
            <span>{isAuthenticated ? 'Voltar ao Perfil' : 'Voltar ao início'}</span>
          </button>

          <span className="font-serif text-[24px] font-semibold tracking-[0.16em] text-[#383331]">
            MOVA
          </span>
        </header>

        {/* Document Switcher */}
        <nav
          aria-label="Documentos legais"
          className="inline-flex items-center p-1 rounded-[12px] bg-[#EDE4DC] border border-[#E5D8D3]"
        >
          <a
            href="#/privacidade"
            onClick={(e) => {
              e.preventDefault();
              onSwitchKind('privacidade');
            }}
            aria-current={isPrivacy ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-[9px] text-xs sm:text-sm transition-colors ${
              isPrivacy
                ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                : 'text-[#80636A] hover:text-[#383331]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-[#B98283]" aria-hidden="true" />
            <span>Política de Privacidade</span>
          </a>
          <a
            href="#/termos"
            onClick={(e) => {
              e.preventDefault();
              onSwitchKind('termos');
            }}
            aria-current={!isPrivacy ? 'page' : undefined}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-[9px] text-xs sm:text-sm transition-colors ${
              !isPrivacy
                ? 'bg-[#FFFFFF] text-[#383331] font-medium shadow-xs'
                : 'text-[#80636A] hover:text-[#383331]'
            }`}
          >
            <FileText className="w-4 h-4 text-[#80636A]" aria-hidden="true" />
            <span>Termos de Uso</span>
          </a>
        </nav>

        {/* Document Card */}
        <article className="mova-card p-6 sm:p-10 space-y-6">
          {isPrivacy ? (
            <>
              <div className="space-y-2 pb-5 border-b border-[#ECE2DD]">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  LGPD · LEI Nº 13.709/2018
                </p>
                <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
                  Política de Privacidade
                </h1>
                <p className="text-sm text-[#80636A]">
                  Versão {APP_META.version} · Última atualização: {APP_META.legalUpdatedAt}
                </p>
              </div>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  1. Responsável e canal de contato
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  O aplicativo <strong>{APP_META.name}</strong> é desenvolvido e operado de forma
                  independente por <strong>{APP_META.responsibleName}</strong>. Para dúvidas,
                  suporte técnico ou solicitações relacionadas à Lei Geral de Proteção de Dados (Lei
                  nº 13.709/2018 — LGPD), entre em contato pelo e-mail:{' '}
                  <a
                    href={`mailto:${APP_META.supportEmail}`}
                    className="font-semibold text-[#965F61] underline underline-offset-4 hover:text-[#383331]"
                  >
                    {APP_META.supportEmail}
                  </a>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  2. Quais dados tratamos na Versão 1.0
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  O {APP_META.name} foi desenhado com o princípio de minimização de dados. Na
                  Versão {APP_META.version} (100% gratuita), apenas as informações inseridas
                  voluntariamente por você são mantidas no aplicativo:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-[#383331]/90 leading-relaxed">
                  <li>Nome ou apelido (opcional) e e-mail opcional, se você optar por preencher;</li>
                  <li>Ano em foco, áreas prioritárias, frase de intenção e preferências visuais;</li>
                  <li>Metas, etapas do checklist, revisões semanais e lembretes configurados;</li>
                  <li>Registros pessoais do diário e anotações de gratidão;</li>
                  <li>
                    Fotos e imagens selecionadas pela própria usuária para compor seu Vision Board.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  3. Onde os dados ficam armazenados
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  Na Versão {APP_META.version}, seus quadros, metas, fotos e registros de diário ficam
                  salvos exclusivamente no armazenamento local do seu próprio dispositivo. Se você criar
                  uma conta (opcional), guardamos também no Firebase, serviço do Google, os dados de
                  login e um perfil com nome, e-mail, endereço da foto da conta, forma de login, tema,
                  ano em foco e datas de criação e atualização. Não coletamos dados financeiros ou de cartão de crédito, não exibimos
                  anúncios e não vendemos nem compartilhamos seus dados pessoais com terceiros para
                  fins de publicidade ou rastreamento.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  4. Permissões opcionais
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-[#383331]/90 leading-relaxed">
                  <li>
                    <strong>Galeria de fotos / seletor de arquivos:</strong> acessada somente quando
                    você clica em <em>“Enviar foto”</em> para adicionar uma imagem ao seu Vision
                    Board. A imagem escolhida é processada e mantida localmente no aparelho.
                  </li>
                  <li>
                    <strong>Google Agenda / arquivo .ics:</strong> a criação de eventos é totalmente
                    opcional e acontece apenas por ação direta sua. Caso marque uma meta ou item
                    como <em>Privado</em>, o evento gerado utiliza rótulos genéricos (“Bloco pessoal
                    · MOVA” ou “Check-in de meta · MOVA”) para proteger sua privacidade.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  5. Seus direitos como titular (LGPD)
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  Nos termos da LGPD, você tem controle total sobre seus dados diretamente no app:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-[15px] text-[#383331]/90 leading-relaxed">
                  <li>
                    <strong>Acesso e edição:</strong> consulte e altere suas informações a qualquer
                    momento nas telas de Perfil, Vision Board, Metas e Diário.
                  </li>
                  <li>
                    <strong>Portabilidade (backup):</strong> exporte uma cópia integral em formato
                    JSON na tela de Perfil.
                  </li>
                  <li>
                    <strong>Eliminação imediata:</strong> apague sua conta de login, seu perfil na
                    nuvem e todos os dados locais pelo botão <em>“Excluir minha conta e todos os dados”</em> no Perfil.
                  </li>
                  <li>
                    <strong>Canal de atendimento:</strong> dúvidas adicionais podem ser enviadas
                    para{' '}
                    <a
                      href={`mailto:${APP_META.supportEmail}`}
                      className="font-semibold text-[#965F61] underline underline-offset-4 hover:text-[#383331]"
                    >
                      {APP_META.supportEmail}
                    </a>
                    .
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  6. Atualizações desta política
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  Caso futuras versões do {APP_META.name} incluam sincronização em nuvem ou novos
                  recursos, esta Política de Privacidade será atualizada previamente com total
                  transparência e indicação da nova data de vigência.
                </p>
              </section>
            </>
          ) : (
            <>
              <div className="space-y-2 pb-5 border-b border-[#ECE2DD]">
                <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B98283]">
                  TERMOS E CONDIÇÕES · V{APP_META.version}
                </p>
                <h1 className="font-serif text-[34px] sm:text-[40px] font-medium leading-[1.1] text-[#383331]">
                  Termos de Uso
                </h1>
                <p className="text-sm text-[#80636A]">
                  Última atualização: {APP_META.legalUpdatedAt}
                </p>
              </div>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  1. Finalidade do aplicativo
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  O <strong>{APP_META.name}</strong> é uma ferramenta de organização pessoal,
                  visualização de metas (Vision Board), planejamento por etapas e registro de
                  bem-estar e autocuidado. As sugestões prontas de metas relacionadas a finanças,
                  saúde, carreira, estudos ou outras áreas têm caráter exclusivamente informativo e
                  organizacional, <strong>não substituindo</strong> orientação médica, psicológica,
                  jurídica, contábil ou financeira profissional.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  2. Condições da Versão {APP_META.version} (gratuita)
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  A Versão {APP_META.version} do {APP_META.name} é disponibilizada de forma 100%
                  gratuita, sem cobranças ocultas e sem necessidade de cadastro de meio de
                  pagamento. Recursos adicionais ou planos opcionais que venham a ser lançados em
                  versões futuras serão comunicados de forma clara antes de qualquer contratação.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  3. Conteúdo enviado e backup local
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  Você é a única responsável pelas imagens, textos e arquivos próprios enviados ao
                  seu Vision Board, assegurando que possui os direitos ou permissões necessários
                  para utilizá-los em seu espaço pessoal. Como os dados da Versão {APP_META.version}{' '}
                  ficam armazenados localmente no seu dispositivo, recomenda-se realizar
                  periodicamente o <strong>backup JSON</strong> (disponível na tela de Perfil) antes
                  de desinstalar o aplicativo, limpar dados do navegador ou trocar de aparelho.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  4. Propriedade intelectual
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  A marca <strong>{APP_META.name}</strong>, sua identidade visual, interface,
                  códigos, modelos de layout e a biblioteca curada de imagens e frases pertencem a{' '}
                  <strong>{APP_META.responsibleName}</strong> e são protegidos pela legislação de
                  propriedade intelectual aplicável. O uso permitido é pessoal e não comercial.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  5. Privacidade e exclusão de dados
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  O tratamento de dados pessoais segue o disposto na nossa{' '}
                  <a
                    href="#/privacidade"
                    onClick={(e) => {
                      e.preventDefault();
                      onSwitchKind('privacidade');
                    }}
                    className="text-[#965F61] underline underline-offset-4 hover:text-[#383331]"
                  >
                    Política de Privacidade
                  </a>
                  . Você pode apagar integralmente seus registros a qualquer momento utilizando o
                  botão <em>“Excluir minha conta e todos os dados”</em> no Perfil.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-[24px] font-medium text-[#383331]">
                  6. Suporte e contato
                </h2>
                <p className="text-[15px] text-[#383331]/90 leading-relaxed">
                  O aplicativo <strong>{APP_META.name}</strong> é desenvolvido e operado de forma
                  independente por <strong>{APP_META.responsibleName}</strong>. Para dúvidas,
                  suporte técnico ou solicitações relacionadas à Lei Geral de Proteção de Dados (Lei
                  nº 13.709/2018 — LGPD), entre em contato pelo e-mail:{' '}
                  <a
                    href={`mailto:${APP_META.supportEmail}`}
                    className="font-semibold text-[#965F61] underline underline-offset-4 hover:text-[#383331]"
                  >
                    {APP_META.supportEmail}
                  </a>
                  .
                </p>
              </section>
            </>
          )}
        </article>

        <footer className="text-center text-xs text-[#80636A] space-y-1 pb-4">
          <p>
            {APP_META.name} · Responsável: {APP_META.responsibleName}, {APP_META.responsibleRole}
          </p>
          <p>
            Contato:{' '}
            <a
              href={`mailto:${APP_META.supportEmail}`}
              className="text-[#965F61] underline underline-offset-4 hover:text-[#383331]"
            >
              {APP_META.supportEmail}
            </a>{' '}
            · {APP_META.legalUpdatedAt}
          </p>
        </footer>
      </div>
    </div>
  );
}
