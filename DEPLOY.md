# 🚀 Despliegue en Vercel (opcional)

Vercel es la plataforma oficial de Next.js y el despliegue es gratuito.

## Pasos

### 1. Subir el código a GitHub

```bash
git init
git add .
git commit -m "feat: rental-admin skeleton"
gh repo create rental-admin --private --push --source=.
# Si no tienes gh CLI: crea el repo en github.com y sigue las instrucciones
```

### 2. Conectar con Vercel

1. Ve a https://vercel.com → **Add New Project**
2. Importa tu repositorio de GitHub
3. Framework: **Next.js** (detectado automático)

### 3. Agregar variables de entorno en Vercel

En el paso de configuración, agrega las mismas variables de `.env.local`:

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | tu valor |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | tu valor |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | tu valor |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | tu valor |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | tu valor |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | tu valor |

### 4. Deploy

Clic en **Deploy**. Vercel construye y publica automáticamente.

Cada `git push` actualiza el deploy automáticamente.

---

## ⚠️ Dominio autorizado en Firebase

Después de desplegar, agrega tu dominio de Vercel en Firebase:

Firebase Console → Authentication → **Sign-in method** → 
**Dominios autorizados** → Agrega `tu-app.vercel.app`

Sin este paso el login fallará en producción.
