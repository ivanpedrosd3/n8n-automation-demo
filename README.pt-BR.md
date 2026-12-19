# Automação n8n — Operações de leads
**Demonstração de portfólio validada · modo MOCK · não é serviço de produção.**

Uma empresa fictícia recebe eventos comerciais e de suporte; o n8n encaminha eventos a uma API Node.js que valida, classifica e cadastra leads em MySQL. O segundo workflow agenda o processamento de confirmações e follow-ups. Serviços simulados enriquecem os dados e recebem mensagens em formato semelhante ao WhatsApp Cloud API, sem chamadas à Meta ou destinatários reais.

## Executar localmente
Node 26.5.0, npm, Docker Compose v2. A instalação baixa dependências públicas; nenhuma conta paga.
```sh
npm ci --ignore-scripts
npm run setup
docker compose up -d --build api
./scripts/bootstrap-n8n.sh
node --env-file=.env scripts/smoke.js
```
Editor n8n: http://127.0.0.1:5678 (cadastre um administrador local). Monitor: http://127.0.0.1:3005. A importação é destinada a volume novo; se o CLI exigir administrador previamente criado, inicie o n8n, conclua a configuração local, pare o container e reexecute o bootstrap. Não importe em uma instância com workflows de trabalho. O smoke verifica webhook, duplicidade, autenticação, retentativa e follow-up. O dashboard consulta registros efetivos do banco.

## Validação
`npm run lint && npm run build && npm test` e, em ambiente Docker isolado, `./scripts/validate.sh`. Evidências em [VERIFICATION](docs/VERIFICATION.md). [CI 50487352215](https://github.com/ivanpedrosd3/n8n-automation-demo/actions/runs/50487352215) aprovado no código ed70a0a, incluindo workflows reais do n8n e reinicialização do banco.

![Dashboard real com registros fictícios capturado no CI](docs/screenshots/dashboard.png)

 Use `docker compose down` para parar preservando dados. Nunca exclua volumes de outros projetos.

## Segurança e limites
Somente dados sintéticos, portas locais, credenciais geradas não versionadas, SQL parametrizado, fila persistente e tentativas limitadas. A API de leitura é local sem login; não exponha à internet. Não é integração real validada com Meta, nem serviço contratado. Código original MIT; n8n possui licença própria.
[English](README.md) · [Especificação](docs/SPEC.md) · [API](docs/API.md)
