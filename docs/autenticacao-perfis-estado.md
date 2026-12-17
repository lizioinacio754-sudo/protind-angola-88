# Angola Verde Viva — estado da autenticação e dos perfis

## Resultado da inspecção

- A aplicação continua sem autenticação ligada, sem SDK Neon Auth e sem área de perfil. Não foi encontrado um cliente de autenticação paralelo.
- A ligação Neon existente está associada ao projecto. A inspecção consultou somente metadados e não leu registos de utilizadores, sessões, palavras-passe, tokens nem configurações de entrega de e-mail.
- Existem nove tabelas `neon_auth`. `neon_auth.user` já contém UUID, nome, e-mail, confirmação do e-mail, imagem e datas de criação/actualização. A tabela também contém `role`, pelo que a autorização da aplicação não deverá confiar nesse campo; os papéis PROTIND precisam de atribuições próprias e controladas.
- O esquema `protind` não existe. A migração de revisão tem `perfis_utilizador`, `papeis_acesso` e `atribuicoes_acesso`, mas o perfil proposto não contempla ainda todos os campos aprovados (nome completo, nome de utilizador, estado e fotografia com origem controlada). Essa migração não foi alterada nem executada.
- Existe uma linha de configuração Neon Auth e há configuração não nula para palavra-passe, entrega de e-mail, provedores sociais e localhost. Isto não comprova que cada método está activo, que a entrega funciona, nem que os domínios de produção estão autorizados.
- A confirmação do responsável foi que a recuperação/branch de segurança ainda precisa de ser verificada. Por isso, não criar contas, não alterar configuração Auth, não executar SQL e não ligar escritas.

## Preparação concluída sem persistência

- Contrato de leitura de perfil com identificador, nome completo, nome de utilizador, nome visível, e-mail, fotografia opcional, datas, preferências opcionais e estado.
- Contrato de edição limitado a nome visível, nome de utilizador, fotografia HTTPS e preferências. Identidade, e-mail, estado, papéis, datas e campos desconhecidos são rejeitados como dados enviados pelo cliente.
- Catálogo desactivado dos sete papéis pedidos: administrador, gestor, técnico, investigador, estudante, utilizador e denunciante. O catálogo não confere autorização nem habilita escritas.
- Testes cobrem os contratos e a rejeição de tentativas de alteração de campos reservados.

## O que falta para uma implementação real

1. Confirmar no painel Neon uma recuperação utilizável, branch/identificação e data; verificar que o alvo é o ambiente correcto.
2. Confirmar o endereço público Neon Auth e os domínios autorizados. O `VITE_NEON_AUTH_URL` não está configurado neste ambiente; sem o endereço oficial não se deve inventar um endpoint.
3. Rever a configuração de e-mail e os métodos activos no painel Neon; não ler nem copiar credenciais de fornecedor para o código.
4. Rever a migração de perfis e papéis para incluir exactamente os campos aprovados, políticas de acesso, atribuição protegida de papéis e vinculação ao identificador `neon_auth.user.id`. A revisão precisa de aprovação antes de alterar o Neon.
5. Não usar `neondb_owner` com `BYPASSRLS` em operações normais. Definir o menor acesso operacional possível e separar as credenciais de administração.
6. Depois das condições acima, integrar o SDK oficial Neon Auth, criar os fluxos de registo, sessão, saída, recuperação e alteração de palavra-passe, edição do perfil e pedido de eliminação; atribuições de papel devem ser feitas por uma operação administrativa verificada, nunca pelo próprio utilizador.
7. Testar com contas autorizadas: confirmação de e-mail, recuperação, isolamento entre perfis, bloqueio de auto-elevação, acesso móvel/iPhone e leitura de retorno persistente.

Até estes passos serem concluídos, os dados ambientais e as páginas continuam demonstrativos; formulários de demonstração não devem ser apresentados como dados guardados.

## Referência do fornecedor

O Neon documenta SDKs oficiais para aplicação React e TanStack Router; ambos sincronizam a identidade de autenticação com `neon_auth.user`. A integração ainda não foi instalada nem exercitada nesta aplicação: [React — API methods](https://neon.com/docs/auth/quick-start/react) e [TanStack Router](https://neon.com/docs/auth/quick-start/tanstack-router).