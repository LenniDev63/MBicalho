import { MobileLayout } from '@/components/layout/MobileLayout';
import { PageHeader } from '@/components/ui/PageHeader';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TermsOfUseProps {
    role: 'trainer' | 'student';
}

export default function TermsOfUse({ role }: TermsOfUseProps) {
    return (
        <MobileLayout role={role}>
            <PageHeader title="Termos de Uso" backPath={`/${role}/profile`} />

            <ScrollArea className="h-[calc(100vh-80px)]">
                <div className="px-4 py-6 space-y-6 pb-20 text-sm text-foreground/80 leading-relaxed">
                    <div className="card-fitness space-y-4">
                        <h1 className="text-xl font-display font-bold text-center text-primary">
                            TERMOS DE USO E POLÍTICA DE PRIVACIDADE
                        </h1>
                        <p className="font-semibold text-center">MANU BICALHO</p>

                        <p>
                            MANU BICALHO vem, por meio da presente Política de Privacidade e Termos de Uso, declarar seu compromisso com a privacidade, segurança e proteção das informações pessoais de todos os usuários e terceiros que se relacionam com a plataforma e aplicativo Manu Bicalho... Dando total responsabilidade do uso dos dados do app a instituição que se vinculou ao projeto adicionando sua própria marca, esse projeto trata-se de um projeto Open-Source sobre uma licença GPL fornecida pelo desenvolvedor Lenni Nunes de Oliveira, o mesmo não se responsabiliza pelo uso de terceiros pois ele apenas forneceu código fonte gratuito desse projeto em seu repositório do Github e não trata, processa recebe ou utiliza os dados de terceiros desse sistema;
                        </p>
                        <p>
                            Este documento foi elaborado em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD), o Marco Civil da Internet (Lei nº 12.965/2014) e demais normas aplicáveis, podendo ser atualizado periodicamente em razão de alterações legislativas ou operacionais. Recomenda-se que o usuário consulte esta seção regularmente.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">1. DOS DADOS PESSOAIS COLETADOS</h2>
                        <p>
                            1.1 A MANU BICALHO, na qualidade de Controladora de Dados, coleta dados pessoais no momento da criação da conta e durante a utilização dos serviços, com a finalidade de identificar o usuário e viabilizar a correta prestação das funcionalidades oferecidas.
                        </p>
                        <p>
                            1.2 Os dados pessoais coletados incluem, mas não se limitam a: nome completo, CPF, RG, data de nascimento, e-mail, número de telefone, endereço, dados de login, dados profissionais, dados de uso da plataforma e, quando aplicável, dados de pessoa jurídica (razão social e CNPJ).
                        </p>
                        <p>
                            1.3 O usuário declara que os dados fornecidos são verdadeiros, atualizados e pertencem a pessoas reais, responsabilizando-se integralmente por informações próprias ou de terceiros inseridas na plataforma.
                        </p>
                        <p>
                            1.4 A MANU BICALHO não realiza coleta intencional de dados pessoais sensíveis, nos termos da LGPD.
                        </p>
                        <p>
                            1.5 Dados financeiros como número de cartão de crédito, validade e código de segurança não são armazenados pela plataforma.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">2. FINALIDADE DO TRATAMENTO DOS DADOS</h2>
                        <p>2.1 Os dados pessoais coletados poderão ser utilizados para as seguintes finalidades:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>a) Identificação, autenticação e segurança do usuário;</li>
                            <li>b) Prestação dos serviços oferecidos pela plataforma;</li>
                            <li>c) Comunicação institucional, notificações operacionais e suporte;</li>
                            <li>d) Divulgação de funcionalidades, conteúdos e melhorias do aplicativo;</li>
                            <li>e) Análise de uso e métricas para aprimoramento da experiência do usuário;</li>
                            <li>f) Prevenção de fraudes e atividades ilícitas;</li>
                            <li>g) Cumprimento de obrigações legais e regulatórias.</li>
                        </ul>

                        <h2 className="text-lg font-bold text-foreground mt-4">3. DA PROTEÇÃO E ARMAZENAMENTO DOS DADOS</h2>
                        <p>
                            3.1 A MANU BICALHO adota medidas técnicas e administrativas adequadas à proteção dos dados, incluindo criptografia, controle de acesso, firewalls e auditorias.
                        </p>
                        <p>
                            3.2 O acesso aos dados é restrito a profissionais autorizados, limitando-se às finalidades descritas neste documento.
                        </p>
                        <p>
                            3.3 A empresa não se responsabiliza por incidentes decorrentes de falhas externas, ataques cibernéticos inevitáveis ou uso indevido do dispositivo do usuário, salvo comprovada culpa direta.
                        </p>
                        <p>
                            3.4 É responsabilidade do usuário manter a confidencialidade de suas credenciais de acesso.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">4. DO COMPARTILHAMENTO DE DADOS</h2>
                        <p>4.1 Os dados pessoais poderão ser compartilhados apenas nas seguintes hipóteses:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>a) Operações societárias (fusão, aquisição ou incorporação);</li>
                            <li>b) Prestadores de serviços essenciais (hospedagem em nuvem, processamento de pagamentos, suporte técnico, marketing, jurídico);</li>
                            <li>c) Cumprimento de obrigação legal ou ordem judicial.</li>
                        </ul>
                        <p>
                            4.2 A MANU BICALHO exige que terceiros adotem padrões de segurança e confidencialidade compatíveis com a LGPD.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">5. DO USO DE COOKIES</h2>
                        <p>
                            5.1 A plataforma poderá utilizar cookies próprios e de terceiros para autenticação, segurança, personalização de conteúdo, análise de desempenho e publicidade.
                        </p>
                        <p>
                            5.2 O usuário pode gerenciar ou desativar cookies a qualquer momento, ciente de que isso pode limitar algumas funcionalidades do aplicativo.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">6. DOS DIREITOS DO TITULAR DOS DADOS</h2>
                        <p>
                            6.1 O usuário poderá, a qualquer momento, exercer os direitos previstos no artigo 18 da LGPD, incluindo acesso, correção, portabilidade, anonimização ou exclusão de dados.
                        </p>
                        <p>
                            6.2 Os dados serão mantidos pelo período necessário à prestação dos serviços e cumprimento de obrigações legais.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">7. DO CONSENTIMENTO</h2>
                        <p>
                            7.1 Ao se cadastrar e utilizar o Manu Bicalho, o usuário declara que leu, compreendeu e concorda integralmente com estes Termos de Uso e Política de Privacidade.
                        </p>

                        <h2 className="text-lg font-bold text-foreground mt-4">8. RESPONSABILIDADE DO USUÁRIO</h2>
                        <p>8.1 A prescrição de treinos, dietas, suplementações ou quaisquer orientações profissionais é de responsabilidade exclusiva do usuário profissional, observando as normas de seus respectivos conselhos de classe.</p>
                        <p>8.2 A MANU BICALHO não se responsabiliza por danos decorrentes do uso inadequado das informações disponibilizadas na plataforma.</p>
                        <p>8.3 As contas são pessoais e intransferíveis, sendo vedado o compartilhamento de login.</p>

                        <h2 className="text-lg font-bold text-foreground mt-4">9. ASSINATURAS E PLANOS</h2>
                        <p>9.1 Os planos podem ser mensais, trimestrais, semestrais ou anuais.</p>
                        <p>9.2 Poderá ser oferecido período de teste gratuito, conforme divulgado na plataforma.</p>
                        <p>9.3 Em caso de cancelamento, aplicam-se as regras comerciais vigentes no momento da contratação.</p>

                        <h2 className="text-lg font-bold text-foreground mt-4">10. SERVIÇOS DE INTELIGÊNCIA ARTIFICIAL</h2>
                        <p>10.1 A plataforma oferece funcionalidades assistidas por Inteligência Artificial, incluindo, mas não se limitando a:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Resumo de anamneses;</li>
                            <li>Geração de textos automáticos;</li>
                            <li>Prescrição assistida de treinos;</li>
                            <li>Chatbot de suporte.</li>
                        </ul>
                        <p>10.2 As funcionalidades de IA possuem caráter meramente auxiliar, podendo conter limitações técnicas ou imprecisões.</p>
                        <p>10.3 É de responsabilidade do usuário validar qualquer conteúdo gerado antes de sua aplicação prática.</p>
                        <p>10.4 A MANU BICALHO poderá utilizar dados anonimizados para aprimoramento de seus modelos de IA, em conformidade com a LGPD.</p>

                        <h2 className="text-lg font-bold text-foreground mt-4">11. LIMITAÇÃO DE RESPONSABILIDADE</h2>
                        <p>11.1 A MANU BICALHO não se responsabiliza por:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Decisões tomadas com base nas informações da plataforma;</li>
                            <li>Danos indiretos, lucros cessantes ou perda de dados;</li>
                            <li>Falhas decorrentes de fatores externos ou força maior.</li>
                        </ul>
                        <p>11.2 Eventual indenização, se determinada judicialmente, será limitada ao valor efetivamente pago pelo usuário à plataforma.</p>

                        <h2 className="text-lg font-bold text-foreground mt-4">12. ENCERRAMENTO DO ACESSO</h2>
                        <p>12.1 O acesso poderá ser suspenso ou encerrado em caso de:</p>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>Violação dos termos;</li>
                            <li>Uso indevido da plataforma;</li>
                            <li>Condutas ilegais ou ofensivas;</li>
                            <li>Inadimplência.</li>
                        </ul>

                        <h2 className="text-lg font-bold text-foreground mt-4">13. DISPOSIÇÕES FINAIS</h2>
                        <p>13.1 Estes Termos são regidos pelas leis da República Federativa do Brasil.</p>
                        <p>13.2 O foro competente será o da comarca do domicílio da empresa, salvo disposição legal em contrário.</p>
                        <p>13.3 Para dúvidas, solicitações ou exercício de direitos relacionados à privacidade, o usuário poderá entrar em contato pelos canais oficiais da MANU BICALHO.</p>
                    </div>
                </div>
            </ScrollArea>
        </MobileLayout>
    );
}
