const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Para servir arquivos estáticos (frontend)
app.use(express.static('frontend'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rota para receber os dados do laudo e fotos
app.post('/submit', upload.array('photos', 10), (req, res) => {
  const data = req.body;
  const files = req.files;

  // Diretório para salvar relatórios
  const reportsDir = path.join(__dirname, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir);
  }

  const timeStamp = Date.now();
  const reportName = `laudo-${timeStamp}.txt`;
  const reportPath = path.join(reportsDir, reportName);

  // Monta o conteúdo do relatório
  let content = `LAUDO DE PERDAS DE CARGAS - SGS\n\n`;
  content += `Terminal: ${data.terminal}\n`;
  content += `Prefixo Trem: ${data.prefixo || ''}\n`;
  content += `Data/Hora: ${data.dataHora || ''}\n`;
  content += `Nota Fiscal: ${data.notaFiscal || ''}\n`;
  content += `Produto: ${data.produto}\n`;
  content += `Peso Origem: ${data.pesoOrigem}\n`;
  content += `Peso Destino: ${data.pesoDestino}\n`;
  const perdaReal = (parseFloat(data.pesoOrigem || 0) - parseFloat(data.pesoDestino || 0)).toFixed(2);
  content += `Perda Real: ${perdaReal}\n\n`;

  content += `Responsável Cliente: ${data.respCliente || ''}\n`;
  content += `Responsável Ferrovia: ${data.respFerrovia || ''}\n\n`;

  if (files && files.length > 0) {
    content += `Fotos anexadas:\n`;
    files.forEach((file, idx) => {
      content += `- ${file.originalname} (salvo como ${file.filename})\n`;
    });
  } else {
    content += `Nenhuma foto anexada.\n`;
  }

  fs.writeFileSync(reportPath, content);

  res.json({
    message: 'Laudo gerado com sucesso!',
    downloadLink: `/reports/${reportName}`
  });
});

// Servir relatórios
app.use('/reports', express.static(path.join(__dirname, 'reports')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
