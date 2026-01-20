# 🔐 Configurar Service Role Key - PASSO FINAL

## ⚠️ ATENÇÃO: Execute este comando para finalizar a configuração

A chave service_role foi revelada no painel do Supabase. Agora você precisa configurá-la como secret.

### 📋 Instruções:

1. **Copie a chave service_role** do painel do Supabase que está aberto no navegador
   - A chave está visível na seção "service_role" (marcada como SECRET)
   - Ela começa com: `eyJ...`
   - Copie a chave COMPLETA

2. **Execute o comando abaixo** substituindo `COLE_A_CHAVE_AQUI` pela chave copiada:

```powershell
.\node_modules\supabase\bin\supabase.exe secrets set SUPABASE_SERVICE_ROLE_KEY=COLE_A_CHAVE_AQUI --project-ref uwqyqqzlbmuqsuelcqae
```

### 📝 Exemplo de como deve ficar:

```powershell
.\node_modules\supabase\bin\supabase.exe secrets set SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3cXlxcXpsYm11cXN1ZWxjcWFlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNjgwNzExNiwiZXhwIjoyMDUyMzgzMTE2fQ.EXEMPLO_COMPLETO_DA_CHAVE --project-ref uwqyqqzlbmuqsuelcqae
```

### ✅ Verificar se funcionou:

Após executar o comando, verifique se o secret foi configurado:

```powershell
.\node_modules\supabase\bin\supabase.exe secrets list --project-ref uwqyqqzlbmuqsuelcqae
```

Você deve ver `SUPABASE_SERVICE_ROLE_KEY` na lista.

---

## 🎉 Após configurar o secret:

1. **Teste criar um aluno** no aplicativo
2. Se tudo estiver correto, o aluno será criado e receberá um email de convite
3. O aluno aparecerá na lista de "Meus Alunos"

---

## 🔍 Localização da chave no painel:

A chave está visível no navegador que acabei de abrir para você em:
- **Página:** https://supabase.com/dashboard/project/uwqyqqzlbmuqsuelcqae/settings/api-keys/legacy
- **Seção:** "service_role" (marcada como SECRET)
- **Status:** Revelada (clicamos no botão "Reveal")

Basta copiar a chave completa e executar o comando acima!
