# Pilger Group Website (EN/TR) — Azure Static Web Apps

Static site (HTML/CSS/JS) + optional serverless API (/api/lead) for form routing.

## Deploy on Azure Static Web Apps
Use the official quickstart:
https://learn.microsoft.com/azure/static-web-apps/getting-started?tabs=vanilla-javascript

Recommended settings:
- App location: /
- API location: api
- Output location: /

Add API guide:
https://learn.microsoft.com/azure/static-web-apps/add-api

## Email delivery (SendGrid)
Set environment variables in Azure Static Web Apps:
- SENDGRID_API_KEY
- SEND_FROM_EMAIL (verified sender)
Optional:
- ARCHIVE_EMAIL (copy of all leads)

SendGrid binding docs:
https://learn.microsoft.com/azure/azure-functions/functions-bindings-sendgrid

## Domains
Add custom domains in Azure Static Web Apps:
https://learn.microsoft.com/azure/static-web-apps/custom-domain

For apex domain with external registrar:
https://learn.microsoft.com/azure/static-web-apps/apex-domain-external

Redirect pilgergroup.de and pilgergroup.com to pilgergroup.ch using Hostpoint forwarding.
