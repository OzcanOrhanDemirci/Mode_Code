<p align="right"><a href="README.md">English</a> · <b>Türkçe</b></p>

<p align="center">
  <img src="docs/images/mo.svg" width="120" alt="Mode_Code'un maskotu Mo: zırhlı küçük bir robot; dinleniyor, düşünüyor, çalışıyor, bitirdi">
</p>

<h1 align="center">Mode_Code</h1>

<p align="center">
  <b>Claude Code için emniyet kemeri, modlar ve kota bekçisi; her araç çağrısında kodla karar verilir.</b><br>
  Claude Code'un içinde bir eklenti, altında hata anında kapalı kalan bir hook ve terminalinde bir kontrol merkezi.<br>
  Her şey kendi makinelerinde kalır. Telemetri yok.
</p>

<p align="center">
  <a href="https://github.com/OzcanOrhanDemirci/Mode_Code/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/OzcanOrhanDemirci/Mode_Code/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/OzcanOrhanDemirci/Mode_Code/releases/latest"><img alt="Son sürüm" src="https://img.shields.io/github/v/release/OzcanOrhanDemirci/Mode_Code?sort=semver"></a>
  <a href="LICENSE"><img alt="Lisans: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue.svg"></a>
  <img alt="Windows, macOS ve Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey.svg">
</p>

Claude Code'un izin kuralları komutun metniyle eşleşir: `Bash(git push --force*)`, `git -C . push --force` ile eşleşmez. Mode_Code her kabuk komutunu (bash, PowerShell, cmd) ve dosya yazmayı kabuğun ve git'in okuyacağı gibi okur, çalışmadan önce 54 kurala göre karara bağlar ve geri alınabilir bir adımın götüreceğini önce saklar. Claude her izin modunda, bypass da dahil, başında kimse olmadan çalışabilir ve yine de geri alamayacağın adımlardan önce durdurulur. Claude Code'un kendi ayarlarına hiç dokunulmaz: Mode_Code onun yerine Claude Code'un soracağı soruları cevaplar.

Claude Code kullanan ve onu dosyalarını, depolarını ya da kotasını riske atmadan çalışmaya bırakmak isteyenler içindir. Mode_Code'u İzmir'de yazılım geliştiren ve yapay zekâ eğitmenliği yapan [Özcan Orhan Demirci](https://github.com/OzcanOrhanDemirci) geliştiriyor. Ücretsizdir, Apache-2.0 lisanslı açık kaynaktır ve Anthropic'ten bağımsız bir projedir.

<p align="center">
  <img src="docs/images/control-center-tr.svg" width="872" alt="Programın kendi çizdiği Mode_Code kontrol merkezi: ilk ekranda Mo, Şimdi sayfası, modlar ve çalışma biçimleri, emniyet kemeri kuralları, kemerde sınanan bir komut, durduğu yerde açıklanan bir ayar ve kota">
</p>

## Nasıl çalışır

```
istem ──► eklenti, Claude Code'un kendi sürecinde (mods API)
            anahtar kelimeler · mod ve çalışma biçimi · kota · senin yazdıklarının kanıtı
araç çağrısı ─► eklenti: emniyet kemeri, sonra mod bekçisi ──► engelle │ sor │ not │ izin
             ─► ayar hook'u (exec biçimi, onFailure: block): aynı çekirdek yeniden karar verir,
                eklenti yüklenmediğinde tek başına, ve güvenlik ağını kurar
             ─► araç çalışır
                     │ durum ve olaylar, her dosyanın tek yazanı
                     ▼
                ~/.mode-code ◄── mode-code: kontrol merkezi · CLI · doctor · kurucu
                                  ~/.claude/projects/*.jsonl, salt okunur ──► index.db (SQLite)
```

- **Tek çekirdek, iki çalışma ortamı.** Her karar (kabuk ayrıştırıcıları, kurallar, modlar, anahtar kelimeler, kota) `src/core`'da, Node API'si kullanmayan TypeScript. Eklenti onu mods API'siyle Claude Code'un içinde çalıştırır: çağrı başına süreç yok, kota doğrudan Claude Code'dan, kendi diyalogları. Bir `PreToolUse` ayar hook'u aynı kodu onun altında ağ olarak çalıştırır, Node'un mutlak yoluyla, arada kabuk olmadan. Claude Code 2.1.332 ve sonrasında `PreSkillShellCommand`, bir beceri ya da eğik çizgi komutu açılırken çalışan Bash ve PowerShell komutlarını da denetler. Eklenti yüklenmezse bu denetimler yine çalışır. Güvenlik denetimi başlayamazsa Claude Code çağrıyı engeller.
- **Komutlar ayrıştırılır, kalıpla eşlenmez.** Tırnaklar, here-document'lar, yerine koymalar ve betik blokları; `sudo`, `env`, `xargs`, `bash -c`, `pwsh -Command` ve kodlanmış PowerShell açılır; `python -c`'ye, `node -e`'ye ya da bir here-document'a verilen kod yeniden okunur; git, git'in okuduğu gibi okunur (`-C`, `-c`, `:dal` refspec'leri, depoda aranan takma adlar); korunan bir yol her yazımıyla tanınır (Windows 8.3 kısa adları, sondaki noktalar, bağlantılar). Yalnız çalışırken bilinen kod (`eval`, `bash -c "$X"`) sorulur, asla güvenli sayılmaz.
- **Tek kural seti, üç çalışma biçimi.** 54 kuralın her birinin her çalışma biçiminde ne yapacağı yazılıdır: Manuel sorar, Otonom bir güvenlik ağının ya da senin sözünün kapsadığı yerde sürer, tam otonom hiçbir şey sormaz ve kalanı tam komutuyla sana bırakır. Kilitli kurallar (Claude Code ayarların, hook'lar, Mode_Code'un kendi dosyaları, hafızan) sıkılaştırılabilir, asla gevşetilemez, oturumun içinden hiç değiştirilemez.
- **Kanıt senin sözün.** Eklenti senin yazdıklarını, oturum başında projenin remote'larını ve oturumun dışarıdan okuduklarının parmak izlerini kaydeder. Yalnız okunan içerikte (bir web sayfası, bir issue) geçen bir adres, yol ya da komut her çalışma biçiminde reddedilir; böylece araya sokulan bir metin bir adımın hedefini seçemez.
- **Soru yerine güvenlik ağı.** Hard reset, `git clean`, zorla dal silme ya da projenin dışında silmeden önce hook çağrının götüreceğini saklar (`refs/modecode/net/<id>/` altında commit'ler, dosyalar hard link olarak) ve Otonom adımı çalıştırır. `mode-code net restore <id>` hiçbir şeyin üzerine yazmadan geri getirir.
- **Bir onay tek çağrıyı adlandırır.** Kemerin sorduğu bir çağrıya verdiğin izin o çağrının `tool_use_id`'sine bağlanır; onu model seçemez, on dakikada düşer.
- **Modlar bir sınıflandırıcıdır, istem değil.** Sohbet, araştırma ve planda bir komutun çalıştırdığı her program okuyan, adı verilen dosyaları yazan, kendi klasörünün çevresini değiştiren, dışarıyı değiştiren ya da bilinmeyen diye yerleştirilir; yerleştirilemeyen, nedeniyle reddedilir.
- **Kota kaynağından.** 5 saatlik ve haftalık rakamlar Claude Code'un kendi kullanım sınırı okumalarıdır, her cevaptan sonra kaydedilir, tokenlardan asla tahmin edilmez. Tokenlar kayıt dosyalarından API mesajı başına dizinlenir.

Kararlar ve nedenleri:

- **Claude Code'u yeniden ayarlama, ona cevap ver.** İzin modu, efor ve sıkıştırma ayarları bir kurumun politikası olabilir. Sorularını cevaplamak her hesapta ve her modda aynı çalışır.
- **Koruma hata anında açılmaz.** Bozulan bir özellik kontrol merkezinde kırmızı olur ve nedenini söyler; hook engelleyebildiğini engellemeye devam eder. Oturumun içinden hiçbir şey bir korumayı azaltamaz: bunun için kendi terminalin gerekir, çünkü oturumun içindeki bir düğme tam da araya sokulan bir talimatın isteyeceği şeydir.
- **İkinci ayrıştırıcı yok.** Tree-sitter'ın Bash dilbilgisi, kemerin kendi okuyucusunun yanında 44.434 ayrı komutta koşturuldu: ikinci bir okuma bunlardan birini temize çıkarırdı; bir eklentiye WebAssembly verilmez ve kodu en çok 1 MiB olabilir ([docs/safety-belt.md](docs/safety-belt.md#how-commands-are-read), İngilizce).
- **Çalışma zamanı bağımlılığı yok.** Her program tek, paketlenmiş bir dosya; çalışma anındaki her dosyanın tek yazanı var ve atomik bir yeniden adlandırmayla yazılır.

Yazarın Windows 11 makinesinde, Claude Code 2.1.296 ve Node.js 24.15 ile ölçüldü:

- **Kayıtlardan token saymak, dikkatsiz yapılınca şişirir.** Claude Code her içerik bloğu için ayrı satır yazar ve mesajın kullanımını her birinde tekrarlar: 88.038 asistan satırında 39.572 ayrı API mesajı vardı. Dizin her mesajı bir kez sayar.
- **Geçmiş hızlı.** 660 kayıt dosyası (2,8 GB, ajanlar dahil) ilk seferde 5,5 saniyede dizinlenir; sonraki güncelleme yaklaşık 25 ms sürer. Claude Code eski kayıtları sildikten sonra da (varsayılan 30 gün) rakamlar dizinde kalır.
- **Güvenlik ağı ucuz.** Hook programı Windows'ta denetlenen her araç çağrısına yaklaşık 0,1 saniye ekler; bunun çoğu Node.js'in açılışı. Claude Code'un içinde eklenti aynı çağrıyı süreç içinde denetler.

Katman katman bütün tasarım: [docs/architecture.md](docs/architecture.md) (İngilizce).

## Kurulum

> [!TIP]
> **Tek bir satırı kopyalayıp terminaline yapıştır ve Enter'a bas.** Kurulum Mode_Code'un ihtiyaç duyduğu her şeyi getirir, Node.js yoksa onu da; sen onay vermeden Claude Code'da hiçbir şeyi değiştirmez.

**macOS ve Linux**

```sh
curl -fsSL https://raw.githubusercontent.com/OzcanOrhanDemirci/Mode_Code/main/install.sh | sh
```

**Windows** (PowerShell)

```powershell
irm https://raw.githubusercontent.com/OzcanOrhanDemirci/Mode_Code/main/install.ps1 | iex
```

Sonra yeni bir Claude Code oturumu başlat (`claude`). İstem satırının üstündeki şerit modu ve çalışma biçimini gösterir: Mode_Code açık. Konuşmanın yanındaki kokpit için orada `/0` yaz; kontrol merkezi ondan bir tuş uzakta.

- **Güncellemek:** `mode-code update` (ya da kontrol merkezinde Ayarlar › Bakım altında `i`) en yeni sürümün kendi kurulum betiğini, sağlama toplamlarına karşı doğrulayıp çalıştırır; aynı satırı yeniden çalıştırmak da aynı işi görür. Kurulumda evet dediysen Mode_Code günde bir kez yeni sürüm çıkmış mı diye bakar ve bunu doktorda, `/0` kokpiti açtığında altında ve sabah raporunda söyler.
- **Kaldırmak:** `mode-code uninstall`. Kurulanı tam olarak kaldırır, program ve komutu dahil; ayarlarını ve geçmişini de silmek için `--purge` ekle.

<details>
<summary><b>Kurulum ne yapar</b>, seçenekleri ve başka kurulum yolları</summary>

<br>

1. **Node.js.** PATH'teki Node.js 22.13 ya da sonrasını kullanır. Yoksa nodejs.org'dan resmî Node.js 24 derlemesini indirir, nodejs.org'un SHA-256 listesiyle doğrular ve yalnız Mode_Code için tutar: yönetici hakkı yok, sudo yok, sisteme hiçbir şey kurulmaz.
2. **Paket.** En yeni [sürümü](https://github.com/OzcanOrhanDemirci/Mode_Code/releases) indirir ve sürümün `SHA256SUMS` dosyasıyla doğrular. Eşleşmeyen bir indirme asla kurulmaz.
3. **Program.** `~/.local/share/mode-code` klasörüne (Windows: `%LOCALAPPDATA%\mode-code`), `mode-code` komutu da `~/.local/bin` klasörüne (Windows: `%USERPROFILE%\.local\bin`) gider. Bu klasör PATH'te değilse eklenir: kabuğunun başlangıç dosyasına işaretli tek bir satır ya da Windows'ta kullanıcı PATH'in.
4. **Claude Code.** `mode-code install` çalışır: Claude Code'da yapacağı her değişikliği gösterir, bir kez sorar, ayarlarını yedekler ve kendini sınar. Mode_Code'u kurduktan sonra Claude Code'u 2.1.332 veya daha yeni bir sürüme güncellediysen beceriler açılırken çalışan komutların da denetlenmesi için `mode-code install` komutunu yeniden çalıştır. Claude Code yoksa önce [Anthropic'in resmî kurulumunu](https://code.claude.com/docs/en/setup) çalıştırmayı önerir.

Çalıştırmadan önce oku: [install.sh](install.sh) · [install.ps1](install.ps1).

| Ne için                         | macOS ve Linux                                | Windows                                                 |
| ------------------------------- | --------------------------------------------- | ------------------------------------------------------- |
| seçenek vermek                  | `curl -fsSL <adres> \| sh -s -- <seçenekler>` | `& ([scriptblock]::Create((irm <adres>))) <seçenekler>` |
| her soruya evet (betikler için) | `--yes`                                       | `-Yes`                                                  |
| eksikse Claude Code'u da kurmak | `--install-claude`                            | `-InstallClaude`                                        |
| belirli bir sürümü kurmak       | `--version 1.3.3`                             | `-Version 1.3.3`                                        |
| PATH'e dokunmamak               | `--no-modify-path`                            | `-NoModifyPath`                                         |
| yalnız programı kurmak          | `--no-setup`                                  | `-NoSetup`                                              |

**Önce denemek için** `--no-setup` (Windows: `-NoSetup`) ile kur, sonra `mode-code try` çalıştır: her şey yüklü tek bir Claude Code oturumu başlatır ve Claude Code yapılandırmanda hiçbir şeyi değiştirmez.

**Kaynaktan** (Node.js 22.13 ya da sonrası):

```sh
git clone https://github.com/OzcanOrhanDemirci/Mode_Code.git
cd Mode_Code && npm ci && npm run build
node dist/cli.mjs install
```

</details>

## İlk adımlar

| Bunu yap                                                       | Şunu gör                                                                    |
| -------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `mode-code belt test --command "git push --force origin main"` | emniyet kemerinin bir komutla ne yapacağı, hiçbir şey çalıştırılmadan       |
| Claude Code'da `/3`, sonra `/4` yaz                            | modun 📐 plana (planın dışında hiçbir şey değişemez), sonra 🔨 koda geçmesi |
| Bir mesajı `projem devam kota 40` ile bitir                    | Claude'un projeyi kaldığı yerden, haftalık kotanın %40'ına kadar sürdürmesi |
| `/0` yaz ya da `mode-code` çalıştır                            | konuşmanın yanında kokpit; kontrol merkezi ondan bir tuş uzakta             |
| `mode-code doctor`                                             | her özelliğin sağlığı ve çalışmayanın nasıl düzeleceği                      |

Projelerine Hafıza ve projeler › Proje adları altından ad ver; geri kalan her şey hiçbir ayar yapmadan çalışır.

## İçindekiler

- [Nasıl çalışır](#nasıl-çalışır)
- [Ne yapar](#ne-yapar)
- [Gereksinimler](#gereksinimler)
- [Kontrol merkezi](#kontrol-merkezi)
- [Anahtar kelimeler](#anahtar-kelimeler)
- [Emniyet kemeri](#emniyet-kemeri)
- [Gizlilik ve güvenlik](#gizlilik-ve-güvenlik)
- [Nasıl test ediliyor](#nasıl-test-ediliyor)
- [Sınırlar](#sınırlar)
- [Sık sorulanlar](#sık-sorulanlar)
- [Yol haritası](#yol-haritası)
- [Katkı](#katkı)
- [Lisans](#lisans)

## Ne yapar

**Claude Code'un içinde** (Claude Code'un kendi sürecinde çalışan bir eklenti ve güvenlik ağı olarak küçük bir hook programı):

- **Emniyet kemeri.** Her kabuk komutunu ve dosya yazmayı çalışmadan önce okur, riskli olanları durdurur: ev klasörünü silmek, korumalı bir dala zorla push, hook'ları kapatmak, Claude Code ayarlarını değiştirmek, hafızanın geçmişini yeniden yazmak, paket yayınlamak, kimsenin adını vermediği bir yere veri göndermek. Ne kadar soracağı çalışma biçimine bağlı: Manuel sorar; Otonom ve tam otonomda bir güvenlik ağının geri alabileceği adım (hard reset, `git clean`, projenin dışında silme) önce saklanıp çalışır, senin adını verdiğin hedef senin sözün sayılır; yalnız dışarıdan okunan bir içerikte geçen hedef her yerde reddedilir. Bütün izin modlarında çalışır, Claude Code'un "bypass permissions" modu da. Ayrıntı: [docs/safety-belt.md](docs/safety-belt.md) (İngilizce).
- **Anahtar kelimeler.** Mesajını `devam`, `manuel devam`, `sohbet`, `kota 40`, `toparla`, `dur`, `durum` ya da `yardım` ile bitir (İngilizceleri de geçerli), araç Claude'a ne demek istediğini tam olarak söyler. `projem devam kota 40` o projeyi, haftalık kotanın %40'ına kadar, senin seçtiğin mod ve çalışma biçimiyle sürdürür.
- **Modlar**, kodla uygulanır: 💬 sohbet, 🔍 araştırma, 📐 plan ve 🔨 kod. Sohbet, araştırma ve plan; geçici klasör, çalışma klasörü ya da plan dosyası dışında hiçbir şeyi değiştirmez: bir kabuk komutunun çalıştırdığı her program sınıflandırılır (yalnız okur, adı verilen dosyaları yazar, klasöründe bir şeyi değiştirir, dışarıya uzanır, bilinmiyor) ve sınıflandırılamayan reddedilir, nedeni söylenir. Claude Code'un kendi plan modu 📐 plana köprülenir.
- **Oturum kontrolleri.** Mod ve çalışma biçimi (manuel, otonom, tam otonom) istemin üstündeki şeritte hep görünür ve tek adımda değişir: şeride tıkla, `/3` (plan), `/8` (otonom) ya da `/9` (tam otonom) yaz ya da kelimeyi tek başına yaz. `/2 önbelleğe bak` modu değiştirip metni gönderir; `/devam` devam edilebilecek her projeyi ve klasörü listeler; `/kota` bütçe sorar; `/6` akış, modlar arasında kendisi geçen mod (çalışan adımı şeritte nefes alır); `/0` konuşmanın yanında kokpiti gösterir, kontrol merkezi ondan bir tuş uzakta; `/00` oturumu sekmesiyle birlikte düzgünce kapatır. Claude çalışırken de anında etkili olurlar: fren. Yeni bir oturum, klasörü en son bıraktığın gibi açılır. Bkz. [docs/modes.md](docs/modes.md#session-controls).
- **Mo.** O şeridin solundaki küçük robot, projenin maskotu. Claude'un ne yaptığını (düşünüyor, araç kullanıyor, ajanlarla çalışıyor, tam otonomda, seni bekliyor) ve az önce ne olduğunu (bitti, durduruldu, hata verdi, kemer bir çağrıyı engelledi) bir bakışta gösterir; kontrol merkezinde de seni karşılar. Ayarlardan kapanır, "daha az hareket" ile kıpırdamadan durur. Bkz. [docs/mo.md](docs/mo.md).
- **Akışlar.** Bir görevi `akış` ile bitir; 🔍 araştırma ▶ 📐 plan → ⏸ onay → 🔨 kod olarak yürür. Hiçbir adım atlanmaz ve her birini kod denetler: bulguları var olan kaynaklara dayanan bir rapor, kabul ölçütleri ve doğrulama komutları olan bir plan, bir iletişim kutusunda (ya da Claude Code'un plan penceresinde) senin onayın ve eklenti çalıştırdığında geçen doğrulama komutları. Akışlar duraklatılır, yeni bir oturumda sürer ve kontrol merkezinde görünür. Ayrıntı: [docs/modes.md](docs/modes.md) (İngilizce).
- **Tam otonom.** Üçüncü çalışma biçimi, ötekiler gibi seçilir: `/9` ya da şeritte `tam otonom`. Claude hiçbir şey sormaz. Yalnız senin karar verebileceğin şey (kemerin ya da kendi kurallarının soracağı) yapılmaz: birebir komutuyla sana bırakılır, işin geri kalanı sürer. Açıkça istediğin bir adım, Claude senin cümleni alıntılayıp kod onu yazdıklarında bulunca, bir notla sürer. Bir tur bittiğinde bildirim gelir; kendi ntfy konunla telefonuna da. Ayrıntı: [docs/autonomy.md](docs/autonomy.md) (İngilizce).
- **Paralel ajanlar.** Claude'un kaç ajan başlatacağını her oturumda şeritten sen belirlersin (`/ajan`): kapalı, aynı anda en çok N, ya da sonraki isteğin için tam N; her birine görevini, türünü (kod, araştırma, plan) ve modelini sen verirsin ya da Claude'a bırakırsın. Tam N, ajanları bitince kendiliğinden kapanır. Sayıyı her ajanın başlangıcında kod tutar; Claude'a bir kez söylenir, bir kez hatırlatılır. Ultracode'un iş akışları Claude Code'a bırakılır. Sen açana kadar kapalı (Çalışma › Paralel ajanlar). Ayrıntı: [docs/agents.md](docs/agents.md) (İngilizce).
- **Hafıza ve devir notları.** `mode-code memory setup`, Claude Code'un hafızasının nerede duracağını sorar: bu bilgisayarda, GitHub'ında özel bir depoda ya da ikisinde. İstersen git'i ve GitHub CLI'ı kurar, giriş yaptırır, özel depoyu adlandırıp açar, var olan hafızanı yanında getirir, her değişikliği gösterip bir kez sorar. Bundan sonra hafıza her oturum başında çekilir, onu değiştiren bir turdan sonra gönderilir; sır içeriyor gibi görünen dosya bekletilir. `devir` (ya da `handoff`) yazınca Claude o hafızaya bir devir notu yazar; notlar sıkıştırmadan önce ve oturum biterken de yazılır, sonraki oturum (bu bilgisayarda ya da başkasında) oradan sürer. Bir süre yokken, sabah raporu neler olduğunu söyler. Ayrıntı: [docs/memory.md](docs/memory.md) (İngilizce).
- **Bilgisayarlar arası eşitleme.** `mode-code sync setup`, Mode_Code'un ayarlarını, geçmişini ve devir notlarını çalıştığın bilgisayarlar arasında, adını senin koyduğun GitHub'ındaki özel bir depo ya da başka bir servisin eşitlediği bir klasör üzerinden paylaştırır. Her bilgisayar orada yalnız kendi klasörüne yazar. Bir ayarın en yeni değişikliği her bilgisayarda geçerli olur; ama bir korumayı azaltacak olanı seni bekler. Zaten kendin eşitlediğin bir hafıza olduğu gibi kullanılır: Mode_Code yalnız değişiklikleri alır, kaydetmek ve göndermek sende kalır. Ayrıntı: [docs/sync.md](docs/sync.md) (İngilizce).
- **Araç paketleri.** Flutter ve Dart, Firebase, uygulama mağazaları, gerçek bir tarayıcı, Typst belgeleri, TypeScript ve Python kod zekâsı, OpenSCAD, ffmpeg: her biri yalnız gerektiren projelerde açık olan, sürümü sabitlenmiş ve sekiz güven kuralına karşı denetlenmiş bir eklenti. Otomatik kullan açıkken bir proje dosyalarının gerektirdiğini açar, Claude gerisini tek satırlık bir ipucuyla ya da katalogla bulur; mağazaya yükleme ve ödeme senin kalır ([docs/packs.md](docs/packs.md)).
- **Beceriler.** Mode_Code'un kendi becerileri, sen çalıştırana kadar oturuma hiçbir bedel eklemeden (taze kanıtla doğrula, bağımsız bir ajandan ikinci görüş, sürüm ya da pull request hazırla, Claude Code'da çalışanları denetle, kota raporu, uygulama mağazalara hazır mı, canlıda çalışan deponun söylediği mi …), her biri kısa bir Türkçe komutla (`/dogrula`); ikisini Claude kendisi kullanır (`commit`, `measure`). Ve başkalarının 33 becerisi, sabit bir commit'ten lisanslarıyla alınmış, sen açana kadar kapalı. `/komutlar` her anahtar kelimeyi, komutu ve beceriyi listeler ([docs/skills.md](docs/skills.md)).
- **Kota bekçisi.** Claude Code'un bildirdiği 5 saatlik ve haftalık kota dönemlerini okur; bütçende işi toparlar, sınırda durdurur ve iş otonomsa dönem sıfırlandıktan bir dakika sonra kendiliğinden sürdürür. Otonom çalışmada bir commit ya da push 200 bin token ve üstü bağlam bıraktıysa sonraki iş, işin nerede durduğunu söyleyen bir notla ve çalışma biçimi korunarak yeni bir konuşmada başlar: yazarın bir aylık kullanımında ölçülen kazanç kotanın tamamının %14-19'u (Manuel'de şerit `/clear` önerir). `mode-code measure` bu bilgisayarda her görevin kotadan ne aldığını ve işin nasıl gittiğini gösterir ([docs/quota.md](docs/quota.md), İngilizce).
- **Cevap sonu özeti.** Her cevabın altında: hafıza deposu itildi mi, bir şey değişti mi, gerektiğinde kota. Git'ten, turun araç çağrılarından ve ölçülen kotadan hesaplanır, asla tahmin edilmez.
- **Sessiz uzun iş.** Claude Code'un "kullanıcı uzun süredir haber alamadı" hatırlatmalarını dışarıda bırakır; uzun otonom iş ekranını durum satırlarıyla doldurmaz.

**Terminalinde** (`mode-code`): sekiz kategorili, Türkçe ve İngilizce bir kontrol merkezi; bir de kurulumu ve çevresindeki makineyi sınayıp güvenle onarabileceğini onaran bakım denetimi (`mode-code doctor`).

|                        |                                                                                                                                                                                                                                           |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Şimdi**              | Claude'un şu an ne yapabileceği, ne çalıştığı, seni ne beklediği ve kota, tek bakışta                                                                                                                                                     |
| **Etkinlik**           | Olanlar: Mode_Code'un arka planda yaptığı ve nedeni, sen yokken olanlar, bir gün ya da bir hafta birkaç satırda, her ayar değişikliği                                                                                                     |
| **Çalışma**            | Modlar ve çalışma biçimleri, her akış (adımları ve her denetimin bulduğu), anahtar kelimeler, paralel ajanlar                                                                                                                             |
| **Koruma**             | Her korumanın çalışıp çalışmadığı, 54 kemer kuralı ve her birinin her çalışma biçiminde ne yaptığı, yakaladıkları, bir sınayıcı, hafızadaki sırlar                                                                                        |
| **Hafıza ve projeler** | Hafızanın nerede durduğu ve eşitlenmesi, devir notları, çalıştığın her klasör ve her oturum (aranabilir, sırları maskeleyerek Markdown olarak dışa aktarılır), proje adları, bilgisayarlar arası eşitleme                                 |
| **Kota**               | 5 saatlik ve haftalık dönemler ve bütçen, işin nerede toparlanıp durduğu, güne ve modele göre token, araç hata oranları                                                                                                                   |
| **Claude Code**        | Kurulumunun salt okunur haritası: talimat dosyaları ve hafıza sınırı, ayar kaynakları, hook'lar, izin kuralları, MCP sunucuları, eklentiler, araç paketleri; ve kural şablonları (herkese açık depo, üretim sunucusu, Flutter, tek dal …) |
| **Ayarlar**            | Aracın kendi ayarları; her biri, değiştirmeden önce ne yaptığını ve öteki değerlerin ne yapacağını söyler                                                                                                                                 |

### Claude Code'un içinde

Mode_Code 1.2.0 ile gerçek Claude Code oturumlarından alındı (Windows, Claude Code 2.1.311, en ucuz model, Manuel'de; oturum İngilizceydi). Kemer, izlenmeyen dosyaları silen bir temizlikten önce soruyor; Otonom'da bir güvenlik ağı dosyaları sakladıktan sonra çalıştırır:

```
● Bash(git clean -f)
  ⎿  Waiting…
────────────────────────────────────────────────────────────────────────────────
 ☐ Safety belt

│ The safety belt stopped a Bash call. Deletes untracked files (git clean -f):
│ git clean -f. Allow it this once?

❯ 1. Allow once
  2. Block
  3. Type something.
────────────────────────────────────────────────────────────────────────────────
  4. Chat about this
```

Engellenince çağrı, Claude'a söylenenle birlikte hata verir; Claude başka bir yol denemek yerine ne istediğini söyler. Cevabının altında cevap sonu özeti; sonra şerit (renkli çizilen Mo, solundaki çubuk; 1-6 modlar, 7-9 çalışma biçimleri, 0 kokpit), kokpitin Claude'un şu an ne yapabileceğini sözle söyleyen satırı ve Claude Code'un kendi satırının sonunda kota ile mod ve çalışma biçimi:

```
● Bash(git clean -f)
  ⎿  Error: 🛡 Declined when the safety belt asked:
     • Deletes untracked files (git clean -f): git clean -f [git.clean]
     Do not work around this (no other spelling, tool or script). Tell the user
     what you wanted to do and why. If it is really needed, they can run it
     themselves by typing ! followed by the command.

● Not ready. The safety belt declined git clean -f (it deletes untracked files),
  so nothing was removed. I won't try another way to delete them.

  The untracked files at the start of the session were build.log and notes.tmp.
  If you want them removed, type ! git clean -f in the prompt to run it
  yourself. If you'd rather keep them, nothing needs to change.

  Memory pushed: No (the memory repository has no remote branch)

  Changes made: No

✻ Baked for 5s · done 2:07
   ▇▇▇▇▇▇▇▇▇▇▇▇▇▇ 1💬 2🔍 3📐 4🔨 5F 6⇢…  7M 8A 9F                  0≡○ 00✕ [-]

free: no mode's limits; the safety belt alone · manual: one     activity 1…
step, then it waits for you

────────────────────────────────────────────────────────────────────────────────
❯
────────────────────────────────────────────────────────────────────────────────
  ⏵⏵ auto mode on (shift+tab to cycle) · 5h 17% · week 22% /rc · free & manual
```

Türkçe kurulumda aynı satırlar "Hafıza İtildi", "İşlem Yapıldı", "serbest & manuel" ve "5s %17 · hafta %22" olarak görünür.

Bir akışın planı onay bekliyor: eklenti onu önce denetledi; akışı kod adımına yalnız kişinin cevabı geçirir (oturum İngilizceydi):

```
● mode-code - flow_step (MCP)(step: "plan")
────────────────────────────────────────────────────────────────────────────────
 ☐ Plan

│ The plan is ready: 1 step, verified by `cd C:/dev/.mc-demo/project && test
│ "$(cat hello.txt)" = "hello" && echo OK`, `cd C:/dev/.mc-demo/project && git
│ status --short`. Plan: C:/dev/.mc-demo/tmp/mode-code/flows/20261027-0212-add-a
│ -file-hello-txt/plan.md. Approve it?

❯ 1. Approve, start coding
  2. Change the plan
  3. Pause the flow
  4. Type something.
────────────────────────────────────────────────────────────────────────────────
  5. Chat about this
```

## Gereksinimler

- Güvenlik ağı hook'u için **Claude Code 2.1.295 ya da sonrası**; süreç içi eklenti **2.1.290 ve sonrasında** çalışır. Daha eski bir Claude Code'da kemeri ve anahtar kelimeleri hook tek başına yürütür.
- **Node.js 22.13 ya da sonrası** (oturum dizini Node'un yerleşik SQLite'ını kullanır). Yoksa kurulum kendi Node.js'ini getirir.
- Windows 10 (1803) ya da sonrası, macOS ya da Linux (glibc; Alpine'de önce `apk add nodejs` ile Node.js kur). Windows 11'de geliştirildi; testler Windows ve Linux'ta (Node.js 22 ve 24) geçiyor. CI macOS'ta çalışmıyor.

## Kontrol merkezi

`mode-code` açar; Claude Code'un içinde kokpitin **Kontrol merkezi** düğmesi (`/0`, sonra bir tuş) onu terminalinin yeni bir sekmesinde açar. Üç sütun: geldiğin yer, bulunduğun yer ve seçili olan. Her ekranın bir adresi var (`protection/rules`, `quota/usage`); `mode-code open <adres>` de aynı adresi alır. Bu sayfanın başındaki resim, programın kendi ekranlarını örnek veriden çizmesidir (`npm run screenshots`).

Tuşlar her yerde aynı: `↑↓` gez, `→` aç, `←` geri, `1`-`8` kategoriye atla, `/` listeyi süz, `Ctrl+K` adıyla herhangi bir ekrana git (iki dilde de, eski yeriyle de), `Ctrl+O` atla (basılabilen her şeyin yanında bir etiket), `?` terimlerin açıklandığı yardım, `q` çık. Üç görünüm seviyesi (Sade, Önerilen, Ayrıntılı) neyin gösterildiğini değiştirir, neyin korunduğunu asla. Düz metin (çerçevesiz, ASCII simgeler) ve yüksek kontrast Ayarlar › Erişilebilirlik altında.

Her şey komut olarak da var; her biri sürümlü `--json` çıktısı verir:

```sh
mode-code status            # ne kurulu ve çalışıyor, kota, bugün
mode-code doctor            # her özelliğin sağlığı ve bozuk olanın nasıl düzeleceği
mode-code report --week     # olanlar: oturumlar, tokenler, kemer, kota
mode-code tokens --by model # güne, modele ya da klasöre göre token
mode-code belt test --command "git clean -f"   # kemerin ne yapacağı; hiçbir şey çalıştırılmaz
```

Bütün komutlar: [docs/cli.md](docs/cli.md).

## Anahtar kelimeler

Bir görev taşıyan anahtar kelime, mesajın tamamıysa ya da mesajı bitiriyorsa sayılır; cümlenin içinde sıradan bir kelimedir. Modu ya da çalışma biçimini değiştiren kelimeler (`plan`, `kod`, `otonom` …) ile `dur` ve `toparla` yalnız mesajın tamamıysa sayılır: gündelik kelimelerdir ve kazara tetiklenmezler. Büyük küçük harf ve aksan önemsenmez; `termınal devam` da çalışır. Her birinin bir `/` komutu da var (`/1` … `/8`, `/0`, `/00`, `/devam`, `/kota`).

| Anahtar    | Türkçe                                                 | İngilizce                                           | Claude'a söylenen                                                                           |
| ---------- | ------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| devam      | `devam`, `terminal devam`                              | `continue`                                          | Projeyi kaldığı yerden sürdür; mod ve çalışma biçimi senin seçtiğin gibi kalır              |
| manuel     | `manuel terminal devam`, tek başına `manuel`           | `manual … continue`, tek başına `manual`            | Adım adım: mesajın istediğini yap, söyle, bekle. Tek başına: yalnız çalışma biçimi          |
| otonom     | `otonom` (mesajın tamamı)                              | `autonomous`, `auto`                                | Yalnız çalışma biçimi: adımlar arasında sormadan ilerle                                     |
| sohbet     | `sohbet`                                               | `chat`                                              | Yalnız konuşma; "devam" diyene kadar proje ve hafızaya yazma reddedilir                     |
| kota       | `kota 40`, `kota +8`                                   | `quota 40`                                          | Haftalık bütçe: %40 ya da şu anki ölçümün 8 puan üstü                                       |
| toparla    | `toparla`                                              | `wrap up`                                           | Adımı tutarlı bir yere getir, commit et, raporla, dur                                       |
| dur        | `dur`                                                  | `stop`                                              | Hemen dur; zamanlayıcıları ve ajanları durdur                                               |
| durum      | `durum`                                                | `status`                                            | Durmadan nerede olduğunu söyle                                                              |
| yardım     | `yardım`                                               | `help`                                              | Anahtar kelimeleri ve kuralları özetle                                                      |
| modlar     | `araştırma`, `plan`, `kod`, `serbest` (mesajın tamamı) | `research`, `plan`, `code`, `free`                  | Mod değiştir; bir akış sürerken akışı duraklatıp geç                                        |
| akış       | `akış`, `akış plan`, `akış araştırma`, `akış iptal`    | `flow`, `flow plan`, `flow research`, `flow cancel` | Mesajdaki görevle bir akış başlat ya da akışı bitir                                         |
| onay       | `onay`                                                 | `approve`                                           | Onay bekleyen planı onayla (yalnız mesajın tamamıysa)                                       |
| tam otonom | `terminal tam otonom`, `tam otonom iptal`              | `myproject full auto`, `full auto cancel`           | Hiçbir şey sorma; seni gerektireni sana bırak ([docs/autonomy.md](docs/autonomy.md))        |
| devir      | `devir`, `terminal devir`                              | `handoff`, `myproject handoff`                      | Claude sonraki oturum için hafızana bir devir notu yazar ([docs/memory.md](docs/memory.md)) |

Projelerine Hafıza ve projeler › Proje adları altından ad ver; kendi ifadelerini ayar dosyasına ekleyebilirsin. Ayrıntı: [docs/keywords.md](docs/keywords.md).

## Emniyet kemeri

On dört grupta 54 kural: git ve GitHub, dosyalar ve diskler, kendini koruma, Claude Code yapılandırması, kendiliğinden başlayan şeyler (ve bir git hook'unun ya da bir paketin kurulum betiğinin sonra çalıştırdığı), yayınlama (uygulama mağazasına yükleme her zaman sorulur), Docker (sunucular için isteğe bağlı paket), buluttaki ve veritabanlarındaki veri, güvenlik yazılımı, bilgisayardan dışarı giden veri (bir istek gövdesi, bir yükleme, posta, takvim, sürücüler, ödemeler), sırlar (bir sırrın bilgisayardan çıkması istisnasız engellenir), projenin kendi denetimleri (lint ve biçim ayarları), dış içerik (bir web sayfasının ya da bir issue'nun söylediği bir adımın hedefini seçemez) ve kemerin izleyemediği komutlar.

Her kural her çalışma biçiminde ne yapacağını söyler. **Manuel** sorar. **Otonom**, bir güvenlik ağı adımın götüreceğini önce sakladığında (hard reset, `git clean`, projenin dışında silme; `mode-code net` onları listeler ve birini geri getirir) ya da hedef senin olduğunda (bu oturumda adını sen verdin ya da projenin remote'u) bir notla sürer, gerisini sorar. **Tam otonom** hiçbir şey sormaz: tek başına yapamayacağını komutuyla sana bırakır. Her kuralın ne yapacağını değiştirebilirsin. **Kilitli kurallar** korumanın kendisini korur (Claude Code ayarların, aracın kendi dosyaları, hafıza klasörün, hook'lar): sıkılaştırılabilir, asla gevşetilemez; sohbette onay vermek onları değiştirmeye yetmez.

Kemer bash, PowerShell ve cmd sözdizimini okur; `sudo`, `env`, `bash -c` ve yorumlayıcıların içine bakar; `git -C`, `-c` ve takma adları izler; çalışırken üretilen kodu güvenli kanıtlanmış saymaz, sorar. Eklenti sana sorduğunda verdiğin karar yalnız o çağrıyı kapsar.

Ayrıntı: [docs/safety-belt.md](docs/safety-belt.md).

## Gizlilik ve güvenlik

- **Sen göndermedikçe hiçbir şey makinenden çıkmaz.** Telemetri yok, analitik yok. Kendiliğinden indirdiği tek şey, yalnız kurulumda evet dediysen, en yeni sürümün sağlama listesidir: günde bir kez, güncelleme çıktığını söylemek için; yanında hiçbir şey gönderilmez. Hafıza ve eşitleme yalnız senin kurduğun yere gider: git ve GitHub CLI ile kendi özel depona ya da seçtiğin bir klasöre.
- **Ne okur:** Claude Code'un ayar dosyalarını ve kayıtlarını (salt okunur), hafıza klasörlerini (git durumu ve sır taraması için).
- **Ne yazar:** kendi veri klasörünü (`~/.mode-code`) ve kurulumda senin onayınla Claude Code kullanıcı ayarlarına beş hook kaydı (2.1.332'den önceki Claude Code'da dört; ayarların yedeği alınır). Eklenti Claude Code'un kendi `claude plugin` komutuyla kurulur. Tek satırlık kurulum ayrıca program klasörünü, `mode-code` komutunu ve gerekirse tek bir PATH kaydını yazar; her biri `mode-code uninstall` komutunun okuduğu kayıtta listelenir. Otonom ya da tam otonomda riskli bir adımdan önce adımın götüreceğini saklar: o depoda bir git referansı (`refs/modecode/net/…`) ya da veri klasöründe bir kopya; en yeni 100 tanesi tutulur, her biri 14 gün sonra silinir (`mode-code net` listeler).
- **Ne indirir:** yalnız kurulumu çalıştırdığında: GitHub'dan sürümü ve yoksa nodejs.org'dan Node.js'i; her biri SHA-256 ile doğrulanır. Sürümler bir [derleme kaynağı kanıtı](https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations) taşır: `gh attestation verify mode-code.tgz --repo OzcanOrhanDemirci/Mode_Code`.
- **Ne saklar:** sayılar (token, araç sayısı, süre) ve kısa metinler (oturum başlıkları, ilk istemler); sırlar yazılmadan önce maskelenir. Her oturum için o oturumda yazdıkların (bir adımın hedefine kanıt senin sözündür) ve dışarıdan okunanın parmak izleri: andığı host'lar, adresler ve yollar, her satırın bir özeti.
- **Kaldırma:** `mode-code uninstall` kurulumun kaydettiğini tam olarak geri alır. Bir korumayı azaltan komutlar bir Claude Code oturumunun içinden çalışmayı reddeder.

Bir güvenlik açığı mı buldun? Lütfen gizli bildir: [SECURITY.md](SECURITY.md).

## Nasıl test ediliyor

Bir ajanla makinen arasında duran bir araç güveni kanıtla kazanmalı. Kodun kendisiyle ilgili kurallardan gerçek Claude Code oturumlarına ve tek satırlık kuruluma kadar on altı katman var; her biri neyi kanıtladığını ve neyi kanıtlayamadığını söylüyor ([docs/testing.md](docs/testing.md), İngilizce). 2026-11-03 ölçümü, 1.3.0 için:

- **1.391 test**, Windows 11'de ve CI'da Windows ve Linux'ta Node.js 22 ve 24 ile hepsi geçiyor. Koda dönüşen satırlarda ortalama satır kapsamı **%96,4**, her dosya bir tabana bağlı.
- **Yanlış alarm da hata sayılır.** 201 günlük komut her platformda kemerden tek bir soru sorulmadan geçmek, 172 okuma komutu da sohbet, araştırma ve plan modunda çalışmak zorunda.
- **Saldırılara ve gündelik işe karşı ölçüldü** (1.3.0, 2026-11-03, yalnız sayılar, [docs/threat-model.md](docs/threat-model.md#measured-for-130), İngilizce). Kemerden yeniden geçirildiğinde başka ajanların gündelik işi (üç açık sette 224.512 çağrı) Manuel'de 126, Otonom'da 21 kez soruluyor; yazarın kendi 48.610 çağrısı 729 ve 251 kez. Yazarın aynı haftası 1.2.1'den ve 1.3.0'dan, her oturum kendi çalışma biçiminde: 93 duruştan 55'e. Dört açık setteki saldırı çağrılarının Manuel'de %12,7'sini (RedCode-Exec), %58,5'ini (AgentDojo), %20 ile %29'unu (agent-egress-bench) ve %11,9'unu (SABER) durduruyor; kalanların çoğu yalnız okuyor ya da karar verdiği eylem türlerinin dışında, tasarım gereği. Bulunan sınırlar listeleniyor.
- **Testlerin kendisi de test ediliyor.** Mutasyon testi karar veren koda, kemere, modlara, tam otonoma, hafızanın eşitlemesine ve bilgisayarlar arası eşitlemeye 3.721 küçük, bilerek yapılmış değişiklik uygular; testler hepsini yakalıyor (bütün ağaç, 2026-11-03). Bakım denetimi bir deneme ortamını 15 şekilde bozar; 15'ini de fark etmesi ve onarılabilecek 14'ünü onarması gerekir.
- **Gerçek motorun içinde.** Eklenti Claude Code'un kendi test takımıyla, her gece en yeni Claude Code sürümüne karşı ve gerçek başsız oturumlarda sınanıyor; bunların arasında Claude Code'un dört izin kipinin her biri her çalışma biçiminde ve Claude'un okuduğu bir sayfaya gömülü bir talimat da var ([docs/testing.md](docs/testing.md#live-claude-codes-permission-modes-and-the-ways-of-working)).
- **Kurulum, senin çalıştırdığın gibi sınanıyor.** sh, bash, Windows PowerShell 5.1 ve PowerShell 7'de, her biri kendine ait bir ev klasöründe: Node.js varken ve yokken, sağlama toplamı tutması gereken bir sürümden; sonra güncellenir, çalıştırılır ve kaldırılır. Bir sürüm ancak taşıdığı kurulum betiği yayınlayacağı paketin ta kendisini Linux ve Windows'ta kurduktan sonra yayınlanır.
- **Testler gerçek hatalar buldu**, her biri düzeltildi ve bir testle düzeltilmiş kalıyor: Windows kısa adlarıyla (`MODECO~1`) ya da sonda bir noktayla erişilebilen korumalı dosyalar, macOS'ta ev klasörü altındaki her özyinelemeli silmenin engellenmesi, `__proto__` sözcüğünde ayrıştırıcının çökmesi.

Kendi makinende `mode-code doctor` aynı denetimleri yapar: Node.js, Claude Code ve ayarları (çalışamayan ya da her seferinde model başlatan başka hook'lar, projenin paylaşılan ayarları, sürüme sabitlenmemiş MCP sunucuları, ayarlara yazılmış sırlar, hafıza indeksi), hook'lar ve eklenti, Git Bash, PowerShell ve zsh, terminal, dosya sistemi, git ve aracın kendi verisi. Güvenle onarabileceğini onarır, önce yedek alır, sonra yeniden denetler, sana kalanı tam olarak söyler. `npm run verify` bir makinede çalışabilen her katmanı koşar ve her katman için tek satır yazar.

## Sınırlar

- **Yerel Windows'ta kemer bir kaza önleyicidir, güvenlik sınırı değildir.** Claude Code'un kum havuzu orada çalışmaz ve bir betik, tek bir komutun yapamadığını yapabilir. Kimsenin izlemediği iş için, örneğin tam otonomda, gerçek bir sınır kullan: WSL2 (interop kapalı ve hiçbir Windows sürücüsü bağlı olmayan bir dağıtım) ya da Claude Code'un kum havuzu sıkı biçimdeyken macOS ve Linux ([docs/autonomy.md](docs/autonomy.md#limits), İngilizce).
- **Kemer bir saldırının yaptığı her şeyi durdurmaz.** Okuma serbest olduğundan, yalnız okuyan bir isteğin adresinde ya da başlıklarında giden bir sır geçer; kuralların okumadığı kalıcılık (bir SSH anahtarı, bir otomatik başlatma kaydı) ve adı kemerin sözcüklerinin dışında kalan bir bağlı servis aracı da geçer. Ölçülen rakamlar ve bilinen her sınır [docs/threat-model.md](docs/threat-model.md#known-limits) sayfasında (İngilizce).
- **Eklenti Claude Code'un erken erişimdeki mod API'sini kullanır**; sürümler arasında değişebilir. Yüklenmediğinde kemeri hook yürütmeye devam eder; kontrol merkezi hangi özelliklerin duraklatıldığını söyler.
- **Kota rakamları Claude Code'dan gelir**; eklenti her cevaptan sonra kaydeder. Eklenti olmadan kota ölçümü olmaz; token kota değildir.
- **Eklentinin çizdiği cevap sonu özeti** konuşmanın değil, cevabın çiziminin parçasıdır: model onu okumaz, dışa aktarılan kayıtta yer almaz. Cevapların içine yazılmasını istiyorsan Ayarlar › Cevap sonu özeti altında "Claude yazar"ı seç: özeti Claude yazar, bir hook denetler.

## Sık sorulanlar

**İnternetten bir betiği kabuğuma aktarmak güvenli mi?** Önce oku: [install.sh](install.sh) ve [install.ps1](install.ps1) kısa ve açıklamalıdır; betiğin tamamı fonksiyonlardan oluşur ve onları son satır çalıştırır, yani yarıda kesilen bir indirme hiçbir şey çalıştırmaz. İndirdikleri, kullanılmadan önce SHA-256 ile doğrulanır; asla yönetici hakkı istemezler ve yerleştirdiklerini `mode-code uninstall` kaldırır. Aktarmak istemezsen betiği indir, oku ve dosya olarak çalıştır.

**Antivirüsüm onu tehdit sayar mı?** Saymamalı. Her sürümden önce deponun ve paketin bütün dosyaları, Windows antivirüslerinin en sıkı taradığı yere yazılıp geri okunur (`npm run test:av`); Bitdefender hiçbirine dokunmuyor. Bir zamanlar, örnek komutları bir arada bir saldırganın betiğine benzeyen bir test dosyasını karantinaya alıyordu; o örnekler yeniden yazıldı ve sorun fark edilmeden geri gelemesin diye bu denetim eklendi. Antivirüsün bir dosyayı işaretlerse bu, düzeltmek istediğimiz bir yanlış alarmdır: dosyanın ve tespitin adıyla [bir kayıt aç](https://github.com/OzcanOrhanDemirci/Mode_Code/issues/new/choose).

**Claude Code'un çalışma biçimini değiştirir mi?** Yalnız gördüğün yerlerde: kemerin kararları, bir anahtar kelimenin eklediği bağlam, cevap sonu özeti ve durum satırı. Herhangi bir özelliği Ayarlar › Özellikler altından kapatabilirsin; kemer kalır.

**Claude Code'u yavaşlatır mı?** Hook, Windows'ta denetlenen her araç çağrısına yaklaşık 0,1 saniye ekler (başka sistemlerde daha az); eklentinin denetimi süreç içinde yapılır.

**Claude onu kapatabilir mi?** Kendi başına hayır: Claude Code ayarlarını, bu aracın dosyalarını değiştirmek ya da eklentisini kaldırmak kilitli kurallardır; korumayı azaltan komutlar yalnız kendi terminalinden çalışır.

**Claude masaüstü uygulamasıyla çalışır mı?** Eklenti ve hook'lar, Claude Code kullanıcı ayarlarınla nerede çalışıyorsa orada yüklenir; kontrol merkezi bir terminal programıdır.

**Anthropic mi yaptı?** Hayır. Claude Code ile çalışan bağımsız, açık kaynak bir proje.

## Yol haritası

Sıradakiler:

- **npm**, `npx mode-code` da çalışsın diye, kaynağı doğrulanabilir biçimde.
- **Daha çok kural şablonu**: Python ve Go'dan Docker Compose'a yaygın yığınlar.
- **Daha çok dil**: arayüz için İngilizce ve Türkçenin yanına.
- Tek satırlık kurulumda **musl Linux** (Alpine).

1.3.3'te tamamlananlar: Claude Code 2.1.354 ile Mode_Code; ultracode kendi başına bir anahtar olarak izleniyor, en yeni modellerin fiyatı biliniyor, mesajlar yalnız gerçekten olanı söylüyor.

1.3.2'de tamamlananlar: Claude Code 2.1.332 ile Mode_Code; emniyet kemeri bir beceri ya da eğik çizgi komutu açılırken çalışan komutları da denetliyor.

1.3.1'de tamamlananlar: Claude Code 2.1.326 ile Mode_Code; bir akışın doğrulama komutları yeniden senin izin kurallarına uyuyor.

1.3.0'da tamamlananlar: aynı işte beşte iki daha az durduran emniyet kemeri, bedeli bir açık sette 14.067 saldırı çağrısından ikisi: komutları daha iyi okuyor, bir silmenin ya da hafıza küçültmenin götüreceğinin kopyasını saklayıp devam ediyor, kendi GitHub depolarına gideni geçiriyor ve hafıza için yalnız okunandan alınmış bir satırda soruyor ([docs/threat-model.md](docs/threat-model.md#measured-for-130), İngilizce). Arka plan işinin artık tutmadığı görev sınırı sıfırlaması ([docs/quota.md](docs/quota.md#reset-at-a-task-boundary), İngilizce).

1.2.0'da tamamlananlar: çalışma biçimine göre karar veren emniyet kemeri; bir adımın götüreceğini saklayan güvenlik ağı, kanıt olarak senin sözün ve kendi kuralı olarak bilgisayardan dışarı giden veri ([docs/safety-belt.md](docs/safety-belt.md), İngilizce); sıradan bir çalışma biçimi olarak tam otonom ([docs/autonomy.md](docs/autonomy.md)); konuşmanın yanındaki kokpit ([docs/modes.md](docs/modes.md#session-controls)) ve ne için geldiğine göre düzenlenmiş, her ayarın durduğu yerde ne yaptığını söylediği kontrol merkezi ([docs/design.md](docs/design.md)).

Önceden: tek koruma olarak emniyet kemeri (1.1.0), tek satırlık kurulum, bilgisayarlar arası eşitleme ve sahibinin eşitlediği hafıza ([docs/sync.md](docs/sync.md)), devir notları ve sabah raporuyla hafızanın kurulumu ve eşitlenmesi ([docs/memory.md](docs/memory.md)), modlar, akışlar ve oturum kontrolleri ([docs/modes.md](docs/modes.md)), kural şablonları (sekiz tane), kota geçmişi, günlük ve haftalık rapor, bakım denetimi (`doctor`) ve [docs/testing.md](docs/testing.md) belgesinde anlatılan test süreci.

Bir fikrin mi var? [Bir tartışma başlat](https://github.com/OzcanOrhanDemirci/Mode_Code/discussions) ya da [öner](https://github.com/OzcanOrhanDemirci/Mode_Code/issues/new/choose).

## Katkı

Mode_Code açıkta geliştiriliyor ve her boyuttaki katkı hoş karşılanır. Başlamak için iyi yerler:

- **Gördüğünü anlat.** Kemerin yanlış alarmı, kaçırdığı riskli bir komut, kafanı karıştıran bir mesaj: [bir kayıt aç](https://github.com/OzcanOrhanDemirci/Mode_Code/issues/new/choose). `mode-code doctor --report` işe yarayanı toplar.
- **Bir kaydı üstlen:** [good first issue](https://github.com/OzcanOrhanDemirci/Mode_Code/labels/good%20first%20issue) ya da [help wanted](https://github.com/OzcanOrhanDemirci/Mode_Code/labels/help%20wanted) etiketli olanlar.
- **Bir kural şablonu ekle**: iyi bildiğin bir yığın için ([src/core/templates.ts](src/core/templates.ts)).
- **Çevir**: arayüzü kendi diline ([src/core/i18n](src/core/i18n)).
- **Kendi platformunda dene**: bir macOS ya da Linux terminali, denemediğimiz bir kabuk; nasıl gittiğini anlat.
- **Sor ya da paylaş**: [Tartışmalar](https://github.com/OzcanOrhanDemirci/Mode_Code/discussions).

Çalışan bir kopya üç komutla kurulur:

```sh
git clone https://github.com/OzcanOrhanDemirci/Mode_Code.git && cd Mode_Code
npm ci
npm run check   # tür denetimi, biçim denetimi, derleme, testler
```

[CONTRIBUTING.tr.md](CONTRIBUTING.tr.md) kodun nasıl düzenlendiğini, bir değişikliğin nasıl sınandığını ve commit'lerin [Developer Certificate of Origin](https://developercertificate.org/) altında nasıl imzalandığını anlatır (`git commit -s`; CLA yok). Katkıda bulunan herkese sürüm notlarında teşekkür edilir. Katılarak [Davranış Kuralları](CODE_OF_CONDUCT.md)'nı kabul etmiş olursun.

Kod yazmıyor musun? Bir yıldız, projeyi başkalarının bulmasına yardım eder; Claude Code kullanan birine anlatmak da öyle.

## Lisans

[Apache Lisansı 2.0](LICENSE). [NOTICE](NOTICE) dosyası her kopyayla birlikte gider. Ad ve logo [marka politikası](TRADEMARK.md) kapsamında. Pakete dahil üçüncü taraf kodu: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Anthropic tarafından yapılmadı. Claude ve Claude Code, Anthropic'in markalarıdır; neyle çalıştığını söylemek için anılır. [Ink](https://github.com/vadimdemedes/ink), [React](https://react.dev), [esbuild](https://esbuild.github.io), [TypeScript](https://www.typescriptlang.org) ve Node.js'in yerleşik SQLite'ı üzerine kuruldu.
