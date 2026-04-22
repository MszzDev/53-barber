import axios from "axios";

// Criamos uma instância do Axios apontando para o nosso servidor Node
export const api = axios.create({
  baseURL: "http://localhost:3333/api",
});
