# Portfólio Tech — Joaquim Köster

Portfólio pessoal de Joaquim Köster, desenvolvido com React + Vite. Inclui projetos, habilidades, traduções em português e inglês e um globo 3D interativo. No celular, a navegação fica em um menu de três pontinhos.

## Executar

Requer Node.js 20.19+ ou 22.12+.

```sh
git clone https://github.com/Joaquimkoster/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Para acessar pelo celular na mesma rede Wi-Fi, execute `npm run dev -- --host 0.0.0.0` e abra no celular o endereço `Network` exibido pelo Vite. Mantenha o servidor em execução durante o acesso.

## Validar e gerar a versão de produção

```sh
npm run lint
npm run build
npm run preview
```

Para publicar, envie o conteúdo de `dist/` para a hospedagem estática. O build usa caminhos relativos e também funciona em subdiretórios. A navegação usa âncoras e não precisa de configuração de rotas no servidor.

`node_modules/`, `dist/`, configurações locais e credenciais ficam fora do Git. Instale as dependências com `npm ci` e gere `dist/` com `npm run build`.

## Estrutura

- `src/main.jsx`: inicialização do React com StrictMode.
- `src/App.jsx`: composição da página e estado de idioma.
- `src/components/`: navegação, apresentação, sobre, skills, projetos e rodapé.
- `src/data.js`: tecnologias, projetos, imagens e links.
- `src/translations.js`: textos em português e inglês.
- `src/hooks.js`: idioma, seção ativa, preferência de movimento e efeitos de rolagem.
- `src/index.css`: estilos e regras responsivas.
- Os ícones sociais usam transições de cor no hover e no foco por teclado: azul no LinkedIn, roxo no GitHub, degradê no Instagram, vermelho no YouTube e azul-claro no e-mail.
- `public/img/`: imagens e ícones locais, copiados para o build pelo Vite.
- `scripts/`: scripts Python que geram o globo 3D a partir do modelo original (veja abaixo). Não fazem parte do build.

## Detalhes da interface

- Na home, a linha de áreas (HPC, IA, computação científica, web) é digitada como num terminal, com cursor piscando. O texto vem de `hero.focus` em `src/translations.js`, separado por `|`, e o rodapé usa o mesmo texto.
- Enquanto o globo 3D carrega, um indicador circular mostra a porcentagem do download e some quando o modelo aparece.
- Os cards da KosterTI e da TAURIVAN mostram os logos das empresas (`public/img/kosterti-logo.png` e `public/img/taurivan-logo.svg`). Um projeto sem imagem nem logo mostra uma fita de "NÃO ULTRAPASSE".
- Em `npm run dev`, erros de JavaScript aparecem numa caixa vermelha na própria página, útil para testar no celular. Isso não entra no build de produção.

## Globo 3D em Sobre mim

O modelo original do Blender está em `src/models/earth.glb`. A home usa `src/models/earth-smooth.glb`, uma versão derivada com a esfera subdividida e normais suaves para eliminar o contorno facetado. A textura é preservada; os marcadores são ajustados à superfície e o arco é reposicionado para conectar seus centros sem afundar no planeta. Para substituir o modelo, mantenha o original nesse caminho e execute `python3 scripts/smooth-earth.py`. O processo também usa `scripts/earth_effects.py` para gerar as camadas, as animações, `earth-details.json` com as posições dos marcadores e `earth-sunlight.hdr` com a iluminação. A importação `?url` do Vite gera os endereços dos arquivos no build, inclusive em subdiretórios.

`src/components/EarthGlobe.jsx` carrega `@google/model-viewer` em um chunk separado quando o globo está próximo da tela. O GLB usa carregamento lazy e fundo transparente. O mapa HDR local simula luz solar e preenchimento ambiente suave, mantendo a Terra e as nuvens foscas, sem reflexão especular. A vista inicial mostra as Américas, com distância fixa e zoom desativado. A rotação automática é de 6°/s e retoma após 2 segundos sem interação. Mouse e toque permitem girar.

A camada de nuvens tem textura transparente local dos exemplos oficiais do Three.js, com fonte e licença em `src/models/textures/`. A animação nativa `EarthDetails` move as nuvens, pulsa os marcadores a cada 2,4 segundos e percorre o arco com três partículas a cada 8 segundos. Não há um loop JavaScript por quadro para esses efeitos. Os nomes dos países usam hotspots do Model Viewer, acompanham os marcadores e ficam ocultos na face oposta do globo.

A preferência por movimento reduzido desativa a rotação, a animação do GLB e os pulsos em CSS. As animações também param fora da tela pelo controle de visibilidade do Model Viewer.

O layout de Sobre mim mantém texto e globo lado a lado em telas maiores e coloca o globo abaixo do texto até 760 px. O enquadramento e a distância fixa ficam nos atributos do visualizador; o tamanho e o alinhamento ficam em `src/index.css`.

A preferência de idioma continua salva em `localStorage` com a chave `portfolio-language`. Os efeitos respeitam a preferência de movimento reduzido do navegador.
