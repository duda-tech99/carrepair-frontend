# Car Repair — Frontend Angular

Frontend Angular 17 para o sistema de gerenciamento de oficina **carRepairBack**.

## Pré-requisitos

- Node.js 18+
- Angular CLI 17: `npm install -g @angular/cli`

## Instalação

```bash
cd car-repair-frontend
npm install
```

## Configuração da API

Edite `src/environments/environment.ts` e aponte para o seu backend:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'  // altere se necessário
};
```

## Rodando o projeto

```bash
ng serve
```

Acesse: **http://localhost:4200**

---

## Módulos

| Módulo | Rota | Endpoints usados |
|---|---|---|
| Dashboard | `/dashboard` | GET todos (resumo) |
| Ordens de Serviço | `/ordens-servico` | `/ordens-de-servico` CRUD |
| Clientes | `/clientes` | `/clientes` CRUD + `/clientes/cpf/{cpf}` |
| Veículos | `/veiculos` | `/veiculos` CRUD + `/veiculos/placa/{placa}` |
| Serviços | `/servicos` | `/servicos` CRUD |

## Estrutura do Projeto

```
src/app/
├── core/
│   ├── models/          # Interfaces TypeScript (Cliente, Veiculo, Servico, OrdemServico)
│   └── services/        # Serviços HTTP (GenericService + específicos)
├── shared/
│   └── components/
│       └── confirm-dialog/  # Diálogo de confirmação de exclusão
└── features/
    ├── dashboard/        # Visão geral com stats
    ├── clientes/         # List + Form
    ├── veiculos/         # List + Form
    ├── servicos/         # List + Form
    └── ordens-servico/   # List + Form
```

## Stack

- **Angular 17** (standalone components, signals)
- **Angular Material** (tema dark customizado)
- **Reactive Forms** (validações espelhando o backend)
- **RxJS** (forkJoin para carregamento paralelo)
- Fontes: **Barlow Condensed** (títulos) + **DM Sans** (corpo)

## Validações

Todas as validações do frontend espelham as do backend:

- CPF: 11 dígitos numéricos
- Telefone: 10 ou 11 dígitos
- CEP: 8 dígitos
- Estado: 2 letras maiúsculas
- Placa: formato padrão `ABC1234` ou Mercosul `ABC1D23`
- Ano: entre 1900 e 2100
