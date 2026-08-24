# Knitting Machine Calculator

Knitting Machine এর ১০টি গুরুত্বপূর্ণ সূত্র নিয়ে তৈরি একটি অফলাইন ক্যালকুলেটর অ্যাপ।
Plain HTML + CSS + JavaScript — কোনো বিল্ড টুল লাগে না, তাই Capacitor দিয়ে সরাসরি
নেটিভ Android অ্যাপে রূপান্তর করা যায়।

## সূত্রসমূহ

1. মেশিন গেজ — `G = N / W`
2. নিডল পিচ — `P = 1 / G`
3. মোট নিডলের সংখ্যা — `N = π × D × G`
4. মেশিনের ব্যাস — `D = N / (π × G)`
5. ওয়েলস প্রতি ইঞ্চি (WPI) — `WPI = Total Wales / Fabric Width`
6. কোর্স প্রতি ইঞ্চি (CPI) — `CPI = Total Courses / Fabric Length`
7. স্টিচ ডেনসিটি — `Stitch Density = WPI × CPI`
8. কাপড়ের GSM — `GSM = Weight × 10,000 / Area(cm²)`
9. কাপড়ের ক্ষেত্রফল — `Area = Length × Width`
10. কাপড়ের ওজন — `Weight = GSM × Area`

## ফাইল স্ট্রাকচার

```
knitting-calculator/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── formulas.js   ← সব সূত্র ও হিসাবের লজিক এখানে
    └── app.js         ← UI রেন্ডার ও ইনপুট হ্যান্ডলিং
```

নতুন সূত্র যোগ করতে চাইলে শুধু `js/formulas.js`-এ `FORMULAS` অ্যারেতে একটা নতুন
অবজেক্ট যোগ করলেই হবে — বাকি সব (নেভিগেশন, ইনপুট ফিল্ড, রেজাল্ট) নিজে থেকেই তৈরি হয়ে যাবে।

## Termux + Capacitor দিয়ে APK বানানো

আগের counter অ্যাপের মতোই ধাপগুলো:

```bash
# ১. প্রয়োজনীয় প্যাকেজ
pkg install nodejs git -y
npm install -g @capacitor/cli

# ২. প্রজেক্ট ক্লোন/কপি করুন এই ফোল্ডারে ঢুকুন
cd knitting-calculator

# ৩. npm init ও Capacitor init (একবারই)
npm init -y
npm install @capacitor/core @capacitor/android
npx cap init "Knitting Calculator" "com.yourname.knittingcalc" --web-dir="."

# ৪. Android প্ল্যাটফর্ম যোগ করুন
npx cap add android

# ৫. ওয়েব ফাইল সিঙ্ক করুন
npx cap sync android

# ৬. Android Studio না থাকলে, Termux-এ gradle দিয়ে বিল্ড করুন
cd android
./gradlew assembleDebug
```

বিল্ড হওয়া APK পাবেন:
`android/app/build/outputs/apk/debug/app-debug.apk`

> নোট: `capacitor.config.json`-এ `webDir` অবশ্যই এই ফোল্ডারের root (যেখানে
> `index.html` আছে) নির্দেশ করতে হবে।

## লোকালি টেস্ট করা

ব্রাউজারে `index.html` সরাসরি খুললেই চলবে — কোনো সার্ভার বা ইন্টারনেট লাগে না।
