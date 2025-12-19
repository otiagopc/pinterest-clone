# Pinterest Clone — Migração para Next.js

## Descrição do Projeto

Este projeto consiste na migração de um clone do Pinterest originalmente desenvolvido apenas com HTML, CSS e JavaScript puro para **Next.js**, com o objetivo de aplicar e comparar diferentes estratégias de renderização do framework, além de analisar impactos de **performance**, **SEO** e **boas práticas** utilizando o **Lighthouse**.

O projeto foi evoluído para possuir múltiplas páginas, simulando funcionalidades reais do Pinterest, como exibição de pins e página de perfil com pins salvos.

---

## Páginas e Tipos de Renderização

### Home — Static Site Generation (SSG)
- **Tipo:** SSG
- A página inicial apresenta conteúdo visual baseado em dados estáticos (lista de imagens), que não dependem do usuário. 
- O uso de **SSG** permite que o HTML seja gerado no build e entregue pronto ao navegador, garantindo melhor desempenho, carregamento rápido e melhor indexação por mecanismos de busca.

### Perfil — Client-Side Rendering (CSR)
- **Tipo:** CSR
- A página de perfil depende diretamente de dados armazenados no `localStorage`, como os pins salvos pelo usuário. 
- Esses dados só existem no navegador, tornando o **CSR** a escolha mais adequada para garantir interatividade e personalização da experiência do usuário.

---

## Deploy

- O projeto em **Next.js** foi publicado na plataforma **Vercel**, enquanto o projeto original em HTML/CSS/JS foi mantido apenas para execução local e comparação de desempenho.

---

## Análise Lighthouse — Antes e Depois

### Projeto Original (HTML / CSS / JS)
- **Performance:** 77  
- **Accessibility:** 100  
- **Best Practices:** 96  
- **SEO:** 91  

### Projeto Migrado (Next.js)
- **Performance:** 78  
- **Accessibility:** 100  
- **Best Practices:** 100  
- **SEO:** 100  

---

## Comparação Métrica HTML / Next.js
| Métrica         | HTML | Next.js |
|-----------------|------|---------|
| Performance     | 77   | 78      |
| Accessibility   | 100  | 100     |
| Best Practices  | 96   | 100     |
| SEO             | 91   | 100     |

---

## Análise dos Resultados

- **Performance:** Houve uma leve melhora no projeto Next.js devido ao uso de **SSG**, que reduz o tempo de carregamento ao entregar o HTML já processado no build.  
- **Accessibility:** A pontuação se manteve máxima em ambos os projetos, pois as boas práticas de acessibilidade já estavam presentes e foram preservadas durante a migração.  
- **Best Practices:** O projeto em Next.js atingiu pontuação máxima devido ao uso de uma arquitetura moderna, melhor organização do código e otimizações automáticas oferecidas pelo framework.  
- **SEO:** O SEO apresentou melhora significativa no projeto Next.js, principalmente pela geração de HTML estático e melhor interpretação do conteúdo pelos mecanismos de busca.  

---

## Frontend Desacoplado

O projeto representa uma abordagem de **frontend desacoplado**, já que o frontend é responsável apenas pela renderização e interação do usuário, sem depender diretamente de um backend tradicional.  
O **Next.js** facilita essa arquitetura ao permitir diferentes estratégias de renderização conforme a necessidade de cada página.

---

## Conclusão

A migração para Next.js trouxe ganhos em **organização**, **escalabilidade**, **SEO** e **boas práticas**, além de permitir o uso consciente de diferentes estratégias de renderização conforme o contexto de cada página.  
O projeto demonstra, na prática, domínio das principais técnicas de renderização do Next.js.
