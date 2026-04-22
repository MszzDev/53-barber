import express from "express";
import cors from "cors";
import routes from "./routes"; // Importa nosso arquivo de rotas central

const app = express();

app.use(cors());
app.use(express.json());

// Diz para o Express usar as rotas que criamos, colocando '/api' antes de tudo
app.use("/api", routes);

const PORT = 3333;
app.listen(PORT, () => {
  console.log(`🚀 Servidor da Barbearia rodando organizado na porta ${PORT}`);
});
