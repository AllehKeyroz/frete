# Estágio 1: Compilação do código React / Vite
FROM node:20-alpine AS builder

WORKDIR /app

# Copia os manifestos de pacotes
COPY package*.json ./

# Instala todas as dependências do projeto
RUN npm install

# Copia o restante dos arquivos do código-fonte
COPY . .

# Compila a aplicação para produção (gera os arquivos estáticos otimizados na pasta /dist)
RUN npm run build

# Estágio 2: Imagem final leve servida pelo Nginx
FROM nginx:alpine

# Copia os arquivos compilados do primeiro estágio para a pasta pública do Nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Copia a configuração personalizada do Nginx para suportar rotas de SPA (Single Page Application)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Abre a porta 80 do container
EXPOSE 80

# Comando para iniciar o servidor web
CMD ["nginx", "-g", "daemon off;"]
