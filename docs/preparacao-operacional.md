# PROTIND — preparação da transformação operacional

Documento de referência recebido: 17/11/2026. Esta entrega continua a auditoria existente, sem a repetir e sem alterar a interface ou a base.

## Implementado e testado nesta etapa

- Contratos Zod de criação de ocorrências: descrição obrigatória, oito categorias pedidas, referências UUID de província e município, comuna opcional, data de calendário válida e localização opcional com coordenadas dentro dos limites globais.
- Catálogo dos cinco estados pedidos, incluindo `em_acompanhamento`; não é um fluxo autorizado de mudança de estado.
- Contratos de criação de projectos: nome, descrição, objectivos, área de intervenção, referências territoriais, início e prazo coerentes.
- Entradas estritas: o chamador não pode enviar responsável, estado, papel, alegação de autenticação ou datas de auditoria. A identidade deverá vir da sessão verificada no servidor.
- **26 testes novos passaram; os 87 anteriores também passaram: 113 testes no total, em seis ficheiros.** Isto comprova validação e bloqueios cobertos, não persistência ou autorização real.
- Presença das variáveis do conector verificada sem ler valores. Chaves presentes não activam acessos.

Os contratos não são importados pelas páginas nem por RPCs de escrita. Não há chamadas de rede, gravação ou sucesso operacional simulado. Uma referência UUID válida não comprova existência, relação territorial, origem oficial ou permissão: essas verificações continuam obrigatórias no futuro servidor.

## Ficheiros alterados

- `src/lib/operational-input.contracts.ts`: novo módulo de validação sem transporte.
- `src/test/operational-input.test.ts`: testes das regras acima.
- `AGENTS.md`: fronteira entre validação, autorização e persistência documentada.
- `roadmap.md`: etapa e bloqueios registados.
- `docs/preparacao-operacional.md`: esta entrega e instruções seguintes.

Não foram alterados os seis ficheiros de páginas, navegação, componentes, estilos, exemplos ou testes anteriores. Por não existir alteração visível, não se repetiu a auditoria de navegador já entregue. Formulários reais, uploads, consultas territoriais e gravação com leitura posterior ainda não estão implementados.

## Revisão do SQL existente — divergências a resolver antes da execução

O SQL preparado permanece intocado e não executado.

1. A criação actual recusa um esquema `protind` já existente: é segura contra substituição, mas não é idempotente no sentido de reaplicação bem-sucedida. Preparar uma migração versionada com registo de aplicação e verificação da estrutura, em vez de usar `IF NOT EXISTS` para esconder divergências.
2. O estado de ocorrência actual inclui `em_campo`; o documento pede `em_acompanhamento`. Rever restrição e mapeamento antes da migração, sem renomear dados existentes automaticamente.
3. Projectos têm descrição opcional no SQL e não têm campos próprios de objectivos, área de intervenção e resultados. O contrato novo é preparação funcional; não está ligado a um INSERT incompatível.
4. Unidades territoriais têm código obrigatório e fonte, mas o documento admite código administrativo apenas quando disponível e pede data de referência e estado de validação explícitos. Rever separação entre identificador interno e código oficial opcional.
5. A hierarquia actual é província/município/comuna. Angola poderá ser contexto nacional, sem inventar uma unidade-pai incompatível com o gatilho actual; qualquer novo tipo exige revisão explícita.
6. Tabela de auditoria imutável não equivale a histórico automático. Operações autorizadas terão de acrescentar eventos e dados de alteração adequados na mesma transacção, sem segredos.

Estas são **propostas de revisão**, não alterações SQL executadas ou autorizadas. Antes de executar a migração, apresentar o SQL revisto, riscos e obter aprovação específica.

## Intervenção necessária no painel Neon — aguardar confirmação

### Recuperação

**Verificação solicitada em 06-12-2026:** a ligação gerida continua associada ao projecto. O conector disponível permite consultas SQL, mas não consulta a API de gestão Neon; portanto, não consigo listar branches, datas de criação, retenção nem configuração de recuperação por esta via. Não há evidência para afirmar que exista ou que não exista um branch de segurança, nem para confirmar um backup, um ponto recuperável ou a janela activa. Não pedi nem li credenciais, não consultei a API de gestão e não alterei a base.

**Procedimento seguro no painel, sem restaurar nem modificar a base actual:**

1. Abrir o projecto Neon que corresponde à ligação `neondb`; confirmar visualmente o projecto, branch principal, endpoint e base antes de qualquer acção. Não inferir o nome do branch a partir da ligação SQL.
2. Na página **Branches**, registar os branches existentes, o identificador/nome, o parent e a data de criação. Não eliminar, reiniciar ou restaurar nenhum branch.
3. Em **Settings → Postgres**, abrir a configuração **History window** e registar o valor actualmente configurado e o intervalo recuperável indicado. A retenção varia por plano e pode ter custo; não a aumentar sem avaliar o custo e obter autorização.
4. Antes de alteração futura, criar um branch separado a partir do branch principal e do estado actual (não de um ponto histórico), atribuindo-lhe um nome identificável, por exemplo `protind-pre-migracao-2026-12-06`. Confirmar na lista de branches a data, o parent e o estado. Verificar custos/limites apresentados antes de confirmar a criação.
5. Manter esse branch sem escritas de teste. Uma branch Neon é um clone isolado copy-on-write, não prova, por si só, que o procedimento PITR foi testado, e não substitui uma cópia independente contra perda do projecto.
6. Para comprovar PITR, primeiro acordar um teste num branch descartável/isolado e confirmar no painel que o procedimento atinge apenas esse branch; nunca escolher **Restore from history** no branch principal de produção. A restauração substitui a linha temporal do branch alvo, embora o Neon crie um branch de segurança após a restauração. Não executar esse teste sem autorização específica.
7. Partilhar apenas os nomes/IDs dos branches, datas, valor da janela de histórico e resultado do teste isolado. **Não enviar ligação PostgreSQL, palavras-passe, tokens ou dados de utilizadores.**

Documentação pública consultada: [Branches](https://neon.com/docs/introduction/branching), [Instant restore](https://neon.com/docs/postgres/backup-restore/branch-restore) e [History window](https://neon.com/docs/postgres/backup-restore/history-window). O Neon descreve branches como clones isolados copy-on-write; PITR depende do histórico retido. O fluxo **Restore from history** substitui a linha temporal do branch alvo, pelo que a consulta deve permanecer apenas de leitura até haver branch isolado e aprovação.

Um branch dentro do mesmo projecto ajuda a isolar uma migração, mas não é uma cópia independente contra perda do projecto inteiro. Se essa protecção for necessária, avaliar separadamente uma exportação encriptada para armazenamento controlado; não guardar exportações, sessões ou credenciais no código, chat ou computador partilhado. Nenhum backup foi criado nesta etapa.

Enquanto não houver confirmação no painel e prova de recuperação isolada, a recuperação continua **não comprovada** e qualquer alteração estrutural fica interrompida.

### Conta operacional mínima

1. Separar a conta usada para migrações da usada pela aplicação.
2. A conta operacional não pode ter `BYPASSRLS` ou privilégios administrativos. Contas criadas no painel Neon podem herdar privilégios elevados; não assumir que uma conta nova é mínima só por ter outro nome.
3. Após revisão da matriz de acesso, preparar SQL específico de conta e concessões para o responsável executar no editor Neon, com palavra-passe escolhida lá. Não conceder acesso global nem acesso normal a sessões/credenciais de `neon_auth`.
4. Associar uma ligação gerida dessa conta quando estiver pronta; a actual `neondb_owner` não será usada nas operações normais.

Não foram criadas contas, concedidos privilégios ou pedidos segredos nesta etapa.

## Próximas etapas e dependências externas

| Etapa | O que falta |
|---|---|
| Identidade | Configuração pública suportada do Neon Auth, origens autorizadas e identificação do administrador inicial; não criar sistema paralelo nem conta arbitrária. Perfis pessoais já constam da proposta e papéis permanecem separados. |
| Acessos | Matriz proposta: administrador supervisiona e gere acessos; técnico regista e actualiza apenas no âmbito autorizado; consultor só lê dados permitidos. O código interno actual `consulta` pode representar o rótulo Consultor, sem criar quarto papel. Validar e aplicar no servidor e base só após identidade e aprovação. |
| Território | Fonte oficial com nomes, relações, referência e validação; prioridade Benguela, referência nacional 21/265. Não inventar municípios, comunas ou limites. |
| Operações | Activar leituras e depois escritas específicas com autorização, transacções, histórico e leitura de retorno; gravação não está concluída enquanto a leitura real não confirmar o resultado. |
| Projectos/mapa/comunas/relatórios | Dependem de esquema revisto, fonte oficial, dados reais autorizados e identidade; os exemplos permanecem demonstrativos. |
| IA | Fontes, datas, versão, distinção observado/estimativa/previsão/recomendação e revisão humana; nenhum serviço pago activado. |
| Publicação | Não automática: recuperação real, acessos, dados, operações e testes verificados, seguidos de aprovação expressa. |

Nenhuma etapa externa está concluída apenas por ter um contrato de entrada ou uma página demonstrativa. A próxima intervenção indispensável é verificar no painel Neon os branches existentes e a History window e, antes de uma futura migração, criar e confirmar um branch separado no estado actual; até haver recuperação comprovada, leituras reais e escritas permanecem desactivadas.