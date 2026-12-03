# Descomplica Gabarito

Aplicativo web para cadastro de avaliações objetivas, lançamento manual de respostas, correção automática e geração de relatórios.

**Criador:** Professor Everton Dias

## Como executar
1. Baixe e extraia a pasta.
2. Abra `index.html` em um navegador moderno.
3. Crie uma avaliação, informe o gabarito e cadastre os alunos.

Não é necessário instalar Python, banco de dados ou servidor.

## Funcionalidades da versão 1.0
- Configuração da avaliação e gabarito de A a E.
- Cadastro de escola, professor, disciplina, série, turma e data.
- Cadastro de alunos e lançamento manual das respostas.
- Correção automática com nota proporcional de 0 a 10.
- Relatório para impressão ou salvamento como PDF pelo navegador.
- Exportação dos resultados em CSV (abre no Excel).
- Backup e restauração em JSON.
- Armazenamento local no navegador (localStorage).

## Publicar no GitHub Pages
1. Crie um repositório público no GitHub, por exemplo `descomplica-gabarito`.
2. Envie todos os arquivos e pastas mantendo a estrutura.
3. Acesse **Settings > Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione `main` e `/ (root)` e salve.
6. Aguarde a publicação e abra o endereço informado pelo GitHub.

## Importante sobre os dados
Os registros ficam no armazenamento local do navegador e dispositivo em que foram cadastrados. Eles não são sincronizados automaticamente entre computadores ou celulares. Faça backups regularmente usando o botão **Fazer backup**. Limpar os dados do navegador pode apagar os registros.

## Observação sobre PDF
O botão **Imprimir / salvar PDF** abre a janela de impressão do navegador. Escolha **Salvar como PDF** como destino.

## Próximas melhorias sugeridas
- Cadastro de várias avaliações por turma com filtros.
- Controle de questões anuladas e pesos personalizados.
- Relatório individual em PDF.
- Importação de alunos por planilha.
- Interface de correção por cartão-resposta.
