# e-Komuna
## Platforma Digjitale per Sherbime Komunale

---

# Problemi

### Qytetaret humbin kohe dhe energji per sherbime komunale

- Proceset manuale jane te ngadalta dhe te komplikuara
- Mungesa e transparences per statusin e kerkesave
- Problemet infrastrukturore mbeten pa raportim
- Komunikimi i dobet mes qytetareve dhe komunes
- Mungesa e nje platforme te unifikuar per sherbime

---

# Zgjidhja

## e-Komuna - Sherbime Komunale ne Gishtat Tuaj

**Nje aplikacion mobil qe lidh qytetaret me komunen**

- Raportoni probleme infrastrukturore me nje klik
- Kerkoni dokumente online pa pritur ne rradhe
- Ndiqni statusin e kerkesave ne kohe reale
- Merrni njoftime te rendesishme nga komuna
- Jepni feedback dhe sugjerime direkt

---

# Kush perfitojne?

### Qytetaret
- Akses 24/7 ne sherbime komunale
- Transparence per statusin e kerkesave
- Raportim i shpejte i problemeve

### Administrata Komunale
- Menaxhim i centralizuar i kerkesave
- Statistika ne kohe reale
- Komunikim efektiv me qytetaret

---

# Demo

## Rrjedha Kryesore e Perdoruesit

1. **Regjistrimi & Hyrja** - Autentifikim i sigurt me OTP
2. **Faqja Kryesore** - Njoftime dhe sherbime te shpejta
3. **Raportimi i Problemeve** - Kategorizim, foto, lokacion
4. **Statusi i Kerkesave** - Ndiqni progresin ne kohe reale

---

# Funksionet Kryesore - Qytetaret

### Raporto Problem
- 4 kategori: Infrastrukture, Mbeturina, Ndricim, Tjeter
- Ngarkim i fotos direkt nga telefoni
- Zgjedhje e qytetit dhe lagjes

### Kerkesa Dokumentesh
- Aplikim online per dokumente
- Ndiqni statusin: Ne Pritje, Ne Shqyrtim, E Perfunduar

### Feedback & Sugjerime
- Dergoni ankesa dhe vleresime
- Komunikim direkt me administraten

---

# Funksionet Kryesore - Admin

### Paneli i Kontrollit
- Statistika ne kohe reale (perdorues, kerkesa, raporte)
- Menaxhimi i kerkesave dhe raporteve
- Postimi i njoftimeve

### Menaxhimi i Qytetareve
- Lista e perdoruesve te regjistruar
- Shqyrtimi i feedback-ut
- Perditesimi i statusit te kerkesave

---

# Teknologjite e Perdorura

### Frontend
- **React Native / Expo** - Aplikacion cross-platform
- **React Navigation** - Navigimi i aplikacionit

### Backend
- **Supabase** - Database, Autentifikim, Storage
- **PostgreSQL** - Ruajtja e te dhenave

### Librari Shtese
- **Expo Image Picker** - Ngarkimi i fotove
- **Expo Location** - Sherbimet e lokacionit
- **Expo Notifications** - Njoftimet push
- **React Native Maps** - Hartat interaktive

---

# Sfida Teknike Interesante

### Autentifikimi me OTP

**Problemi:** Si te sigurohemi qe numri i telefonit eshte real?

**Zgjidhja:**
- Integrimi me Supabase Auth
- Verifikimi me SMS OTP
- Sesione te sigurta me token refresh

```javascript
// Verifikimi i OTP
const { error } = await supabase.auth.verifyOtp({
  phone: phoneNumber,
  token: otpCode,
  type: 'sms'
});
```

---

# Arkitektura e Sistemit

```
┌─────────────────────────────────────────┐
│           React Native App               │
│  (Expo - iOS & Android)                  │
└────────────────┬────────────────────────┘
                 │ API Calls
                 ▼
┌─────────────────────────────────────────┐
│              Supabase                    │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │  Auth   │ │Database │ │ Storage │   │
│  │  (OTP)  │ │(Postgres)│ │ (Files) │   │
│  └─────────┘ └─────────┘ └─────────┘   │
└─────────────────────────────────────────┘
```

---

# Qytetet e Mbuluara

Aplikacioni mbulon **9 komuna** te Kosoves:

| Kolona 1 | Kolona 2 | Kolona 3 |
|----------|----------|----------|
| Prishtine | Peje | Ferizaj |
| Prizren | Gjakove | Gjilan |
| Mitrovice | Vushtrri | Podujeve |

*Cdo qytet ka lagjet e veta te konfiguruara*

---

# Reflektim - Cfare Mesova

### Aftesite Teknike
- Ndertimi i aplikacioneve mobile me React Native
- Integrimi i backend-it me Supabase
- Menaxhimi i autentifikimit dhe sigurise
- Dizajni i UI/UX per perdorues te ndryshem

### Aftesite e Buta
- Planifikimi dhe organizimi i projektit
- Zgjidhja e problemeve komplekse
- Te kuptuarit e nevojave te perdoruesit

---

# Cfare Do Permiresoja

### Afat te Shkurter
- Njoftimet push ne kohe reale
- Harta interaktive per raportimin e problemeve
- Gjurmimi GPS i lokacionit te sakte

### Afat te Gjate
- Integrimi me sisteme te tjera komunale
- Analytics dashboard per administraten
- Shumgjuhesi (Shqip, Serbisht, Anglisht)
- Versioni iOS ne App Store

---

# Permbledhje

## e-Komuna - Ura Digjitale Mes Qytetareve dhe Komunes

**Problemi:** Procese manuale, mungese transparence, komunikim i dobet

**Zgjidhja:** Aplikacion mobil i unifikuar per sherbime komunale

**Rezultati:** Qytetare te kenaqur, administrate efikase

---

# Pyetje?

## Faleminderit per vemendjen!



e-Komuna - Sherbime Komunale ne Gishtat Tuaj
