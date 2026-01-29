# Pomodoro Timer - Documentação do Projeto

Este projeto é um gerenciador de produtividade baseado na técnica Pomodoro, desenvolvido em JavaScript, HTML e CSS, utilizando Tailwind CSS para responsividade e estilos modernos.

## Estrutura dos Arquivos

- **index.html**
  - Estrutura principal da interface do usuário.
  - Contém os elementos visuais do timer, tarefas, estatísticas, notificações e configurações.
  - Não possui estilos customizados internos, apenas classes utilitárias do Tailwind e referências ao CSS externo.

- **styles.css**
  - Arquivo de estilos customizados.
  - Contém regras para botões, notificações, animações, scrollbar e outros detalhes visuais.
  - Todos os estilos customizados do projeto estão centralizados aqui.

- **app.js**
  - Lógica principal do timer Pomodoro.
  - Gerencia o ciclo de trabalho/pausa, controle do tempo, notificações, atualização do display e integração com tarefas.
  - Responsável por inicializar o app, salvar/carregar dados do localStorage e atualizar estatísticas.

- **tasks.js**
  - Gerencia as tarefas do usuário.
  - Permite adicionar, editar, excluir, filtrar e marcar tarefas como concluídas ou ativas.
  - Integra as tarefas ao ciclo Pomodoro, associando pomodoros concluídos a cada tarefa.

- **stats.js**
  - Responsável por calcular e exibir estatísticas diárias e semanais.
  - Atualiza os painéis de "Estatísticas Hoje" e "Últimos 7 Dias" com base nos dados salvos.
  - Gera gráficos e resumos de produtividade.

## Como funciona a lógica geral

- O usuário inicia um ciclo Pomodoro (trabalho), que é controlado pelo app.js.
- Ao finalizar um ciclo, o sistema registra o progresso, atualiza estatísticas e pode alternar para pausas curtas ou longas.
- As tarefas são gerenciadas separadamente, mas integradas ao ciclo Pomodoro.
- Notificações visuais informam o usuário sobre mudanças de estado, conquistas e avisos.
- Todos os estilos customizados estão centralizados no styles.css para facilitar manutenção e colaboração.

---

Se precisar de mais detalhes sobre a lógica de algum arquivo ou função, consulte os comentários no código ou entre em contato com o time de desenvolvimento.
