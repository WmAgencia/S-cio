# Remediação de engenharia

## Critério de liberação

**NO-GO comercial.** A publicação depende de CI aprovada, staging, rollback testado e homologação. A aprovação final exige validação das integrações, restauração, capacidade e janela de observação.

| Prioridade | Trabalho | Estado e evidência |
| --- | --- | --- |
| P0 | Isolamento, sessões, troca de empresa e abas antigas | Em validação. Integrados os nove commits dos PRs 147 e 148 à cópia da main. |
| P0 | Recuperar suíte e publicar com controle | Em validação. Falha na etapa npm test confirmada na CI. Proteção de branch, staging e rollback ainda precisam de evidência. |
| P0/P1 | WhatsApp e recuperação de IA | Em validação. Incluídas mudanças para reconciliar operações interrompidas e impedir reenvio incerto. |
| P1 | Fila persistente, IA, Meta Ads, Stripe, observabilidade e privacidade | Pendente. Validar os fluxos existentes antes de ampliar o escopo. |
| P2 | Modularização, dados e frontend | Em implementação no manifesto de migração. Demais trabalhos pendentes. |
| Lançamento | Estresse, homologação comercial e observação | Pendente. Sem autorização comercial decorrente desta etapa. |

## Sequência para o lote P0/P1

1. Validar a suíte em PostgreSQL descartável e revisar regressões de contexto, revogação e retomada.
2. Usar branch de revisão sem publicação automática. Exigir verificações de aplicação e backup antes de liberar a mudança.
3. Configurar staging com banco, storage e contas de teste próprios. Verificar migrações e ensaiar retorno à versão anterior sem excluir dados ou reverter migrações aditivas.
4. Publicar em produção apenas após esses controles e a homologação aplicável. Verificar versão, saúde e rotas autenticadas. Manter desligados os testes com efeito financeiro, publicidade ou mensagens reais.

### Bloqueios externos a confirmar

A configuração de regras de main exige acesso administrativo. Verificar quais serviços de staging podem ser provisionados com isolamento e sem copiar credenciais produtivas. Confirmar números de WhatsApp e contas de Meta e Stripe reservados à homologação.
