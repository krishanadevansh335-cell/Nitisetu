# NitiSetu Production Deployment Checklist

Use this checklist before deploying to production to ensure everything is configured correctly.

## Pre-Deployment Checklist

### 1. Code Quality
- [ ] All automated tests passing (`npm test -- --run`)
- [ ] No TypeScript errors (`npx tsc --noEmit`)
- [ ] No ESLint errors (`npm run lint`)
- [ ] Production build succeeds (`npm run build`)

### 2. Environment Configuration
- [ ] OpenAI API key obtained and tested
- [ ] `.env.example` file is up to date
- [ ] All required environment variables documented
- [ ] No sensitive data in code or version control

### 3. Security
- [ ] API key stored in environment variables only
- [ ] Input sanitization implemented
- [ ] Rate limiting configured
- [ ] Security headers configured in `next.config.js`
- [ ] HTTPS will be enforced in production

### 4. Testing
- [ ] Tested with multiple Indian languages
- [ ] Tested rate limiting (11+ requests)
- [ ] Tested edge cases (empty, too short, too long input)
- [ ] Tested error scenarios
- [ ] Tested on mobile, tablet, desktop viewports
- [ ] Verified disclaimers appear correctly

### 5. Accessibility
- [ ] Keyboard navigation works
- [ ] ARIA attributes present
- [ ] Color contrast meets WCAG AA
- [ ] Focus indicators visible
- [ ] Screen reader compatible

### 6. Documentation
- [ ] README.md is complete and accurate
- [ ] Deployment instructions are clear
- [ ] Environment variables documented
- [ ] Troubleshooting section included

## Vercel Deployment Steps

### Step 1: Prepare Repository
```bash
# Ensure all changes are committed
git add .
git commit -m "Ready for production deployment"
git push origin main
```

### Step 2: Create Vercel Project
1. Go to https://vercel.com
2. Sign in with GitHub
3. Click "New Project"
4. Import your repository
5. Vercel auto-detects Next.js configuration

### Step 3: Configure Environment Variables
Add the following in Vercel project settings:

**Required:**
- `OPENAI_API_KEY` = `sk-your-actual-key-here`

**Optional (with defaults):**
- `OPENAI_MODEL` = `gpt-4`
- `RATE_LIMIT_MAX` = `10`
- `RATE_LIMIT_WINDOW_MS` = `3600000`
- `MAX_SCENARIO_LENGTH` = `5000`
- `MIN_SCENARIO_LENGTH` = `10`

### Step 4: Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Note your production URL

### Step 5: Post-Deployment Verification
- [ ] Visit production URL
- [ ] Test basic functionality
- [ ] Submit a test scenario
- [ ] Verify response is correct
- [ ] Check disclaimers appear
- [ ] Test rate limiting
- [ ] Verify HTTPS is enabled_______
* __________uction URL:***Prod_____  
__________Date:** __
**___  ________** ______ployed by:

**Dentme of deploy notified
- [ ] Teamredring configu] Monito[  passed
- ionnt verificatmeost-deploy] P [ uccessful
-ment sion deploy] Productd
- [ ems completechecklist itll [ ] A- 
n-off
Sigcs

## rg/do//nextjs.otion: https:entas Documt
- Next.jl.com/supporps://verceSupport: htt Vercel m
-i.coelp.openatps://hupport: ht OpenAI Sts

-pport Contacm`

## Sur-domain.coyou//d): `https: configurein (if domaCustom
- rcel.app`app.veps://your-`htton URL:  Productie:
-hest, update tymenplo

After deuction URLs## Prod branch

ainploys from m auto-de - Vercelush
  d p - Commit anughly
  est thoro
   - Tyllsues locais- Fix **
   loy: Redepandix *F"

2. *onctidu to Pro→ "Promote menu ck "..."lint
   - Cg deploymeorkinrevious w   - Find pments"
ployDete to "ga
   - Naviardbo dashercel Go to Vack:**
   -iate Rollb*Immedent:

1. *fter deploymed ascovers are diissuelan

If # Rollback P
#tes
dacurity upr seck fo] Che)
- [ ilable(if ava feedback view user
- [ ] Retesrror ra[ ] Track ees
- tim execution ionct Vercel funnitor[ ] Mo
- shboard danAIin Opesage alerts  u up[ ] Setoring
- oing Monit## Ongimes

#esponse tr rito] Mon- [ /browsers
rent devicesdiffe Test from  ]on logs
- [ applicati Reviewsage
- [ ]enAI API uOp [ ] Check ashboard
- dcelates in Verror r eronitorrs
- [ ] M4 Hourst 2
### Fiing
onitort MloymenPost-Dep
## .com)
rityheadersecuers (use sity headk secur
- [ ] Chec