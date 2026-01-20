# 🚀 Instruções de Deploy - Edge Functions

## ✅ Status do Deploy

### Edge Functions Deployadas:
- ✅ **invite-student** - Deployada com sucesso!
  - URL: https://supabase.com/dashboard/project/uwqyqqzlbmuqsuelcqae/functions

## 🔐 Configuração Necessária: Service Role Key

A Edge Function `invite-student` precisa da **Service Role Key** para criar novos usuários. Siga os passos abaixo:

### Passo 1: Obter a Service Role Key

1. Acesse: https://supabase.com/dashboard/project/uwqyqqzlbmuqsuelcqae/settings/api
2. Clique na aba **"Legacy anon, service_role API keys"**
3. Localize a chave **service_role** (marcada como `secret`)
4. Clique em **"Reveal"** para visualizar a chave completa
5. **Copie** a chave (ela começa com `eyJ...`)

### Passo 2: Configurar o Secret na Edge Function

Execute o seguinte comando no terminal (substitua `SUA_SERVICE_ROLE_KEY` pela chave copiada):

```bash
.\node_modules\supabase\bin\supabase.exe secrets set SUPABASE_SERVICE_ROLE_KEY=SUA_SERVICE_ROLE_KEY --project-ref uwqyqqzlbmuqsuelcqae
```

**Exemplo:**
```bash
.\node_modules\supabase\bin\supabase.exe secrets set SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3cXlxcXpsYm11cXN1ZWxjcWFlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczNjgwNzExNiwiZXhwIjoyMDUyMzgzMTE2fQ.EXEMPLO_TOKEN_AQUI --project-ref uwqyqqzlbmuqsuelcqae
```

### Passo 3: Verificar se o Secret foi Configurado

```bash
.\node_modules\supabase\bin\supabase.exe secrets list --project-ref uwqyqqzlbmuqsuelcqae
```

Você deve ver `SUPABASE_SERVICE_ROLE_KEY` na lista.

---

## 🧪 Testando a Edge Function

Após configurar o secret, teste criando um novo aluno no aplicativo:

1. Faça login como **trainer**
2. Vá para a página **"Meus Alunos"**
3. Clique em **"+ Novo Aluno"**
4. Preencha os dados e clique em **"Cadastrar e Convidar"**

Se tudo estiver correto, você verá:
- ✅ Mensagem de sucesso: "Convite enviado com sucesso!"
- ✅ O aluno aparecerá na lista
- ✅ Um email será enviado para o aluno com o link de convite

---

## 🔍 Verificando Logs (Debugging)

Se algo der errado, verifique os logs da Edge Function:

```bash
.\node_modules\supabase\bin\supabase.exe functions logs invite-student --project-ref uwqyqqzlbmuqsuelcqae
```

---

## 📋 Checklist Final

- [x] Edge Function `invite-student` deployada
- [ ] Service Role Key configurada como secret
- [ ] Testado criar um aluno
- [ ] Verificado que o email de convite foi enviado

---

## ⚠️ Importante: Segurança

**NUNCA** compartilhe a Service Role Key publicamente ou commite ela no Git!
- ✅ Use apenas via secrets do Supabase
- ✅ Mantenha o `.env` no `.gitignore`
- ❌ Não exponha a chave no código frontend

---

## 🆘 Problemas Comuns

### Erro: "Function not found"
- Verifique se a função foi deployada: `.\node_modules\supabase\bin\supabase.exe functions list --project-ref uwqyqqzlbmuqsuelcqae`

### Erro: "Unauthorized" ou "Missing service_role key"
- Configure o secret conforme Passo 2 acima

### Erro: "User already exists"
- O email já está cadastrado. Use outro email ou delete o usuário existente no painel do Supabase

### Aluno não aparece na lista
- Verifique se o usuário logado tem `role = 'trainer'` na tabela `profiles`
- Execute: `SELECT id, email, role FROM profiles WHERE email = 'seu_email@exemplo.com';` no SQL Editor

---

## 📞 Suporte

Se precisar de ajuda adicional, verifique:
- Logs do navegador (F12 > Console)
- Logs da Edge Function (comando acima)
- Painel do Supabase: https://supabase.com/dashboard/project/uwqyqqzlbmuqsuelcqae
