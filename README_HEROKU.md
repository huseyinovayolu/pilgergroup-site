# Deploy Pilger Group on Heroku (GitHub Integration)

This repo is ready for Heroku:
- `server.js` serves the static site and provides `/api/lead`
- `Procfile` starts the web dyno
- Optional SendGrid email via env vars

Heroku docs:
- GitHub integration: https://devcenter.heroku.com/articles/github-integration
- Node.js on Heroku: https://devcenter.heroku.com/articles/getting-started-with-nodejs
- Custom domains: https://devcenter.heroku.com/articles/custom-domains
- ACM (HTTPS): https://devcenter.heroku.com/articles/automated-certificate-management
