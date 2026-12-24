# Brillouin Lab

**Assignment 2 · Image metadata**

The public [BBBC021](https://bbbc.broadinstitute.org/BBBC021) grid reads all 13,200 rows from
`dataset/BBBC021_v1_image.csv`. Only Node.js and npm are needed for this page.
Run `npm ci` in `frontend`, then choose one version and open <http://127.0.0.1:4217/images>.

| Version | Development | Production build |
| --- | --- | --- |
| Initial, eager grid | `npm start -- -c initial` | `npm run build -- -c production,initial --stats-json` |
| Optimized, lazy grid | `npm start` | `npm run build -- --stats-json` |

Compare a cold load of `/login`, then open Images, select a row and search for `DMSO`.
Run `npm test` to check the dataset and filters.

**Full application**

Install Node.js with npm, the .NET 10 SDK and MongoDB Community Server. Add `mongod` to PATH.

Open three PowerShell terminals in `BrillouinLab` and run one block in each, in order.

**1. MongoDB**

```powershell
New-Item -ItemType Directory -Force .local/db | Out-Null
mongod --dbpath .local/db --bind_ip 127.0.0.1 --port 27183
```

**2. API**

```powershell
dotnet run --project backend --launch-profile LocalDemo
```

**3. Angular**

```powershell
cd frontend
npm ci
npm start
```

Open [http://127.0.0.1:4217](http://127.0.0.1:4217) and click **Use demo account**.
