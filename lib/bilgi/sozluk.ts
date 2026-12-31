/* Kısa terimler: "terim | İngilizcesi | açıklama | varsa ayrıntılı madde" */
const HAM = `
Açık kaynak | Open source | Kaynak kodu herkesçe incelenebilen ve lisansına uygun biçimde kullanılabilen yazılım. |
Air gap | Air gap | Bir ağın başka ağlarla hiçbir bağlantısının olmaması. | kritik-altyapi
Ajan | Agent | Bir bilgisayara kurulan ve merkeze bilgi gönderen küçük yazılım. | edr
Anlık görüntü | Snapshot | Bir sistemin belirli andaki halinin kopyası. Tek başına yedek yerine geçmez. | yedekleme
Antivirüs | Antivirus | Bilinen zararlı dosyaları tanıyıp engelleyen yazılım. | zararli-yazilim
Arka kapı | Backdoor | Normal girişi atlayarak sisteme erişim sağlayan gizli yol. | truva-ati
Atak vektörü | Attack vector | Saldırganın sisteme ulaşmak için kullandığı yol. | saldiri-yuzeyi
Bal küpü | Honeypot | Saldırganı çekmek için kurulan tuzak sistem. | honeypot
Bant genişliği | Bandwidth | Bir hattın birim zamanda taşıyabildiği veri miktarı. | ddos
Base64 | Base64 | Veriyi metin karakterleriyle gösterme yöntemi. Şifreleme değildir, herkes geri çevirebilir. | sifreleme
Beyaz şapkalı | White hat | İzinli çalışan ve bulduğunu bildiren güvenlik uzmanı. | etik-hacker
BGP | Border Gateway Protocol | İnternetteki büyük ağların birbirine yol bildirdiği protokol. |
Biyometrik doğrulama | Biometrics | Parmak izi veya yüz gibi bedensel özelliklerle kimlik doğrulama. | cok-adimli-dogrulama
Botmaster | Botmaster | Ele geçirilmiş cihaz ağını yöneten kişi. | botnet
Bulut bilişim | Cloud computing | Sunucu, depolama ve yazılımın internet üzerinden hizmet olarak kullanılması. |
CAA kaydı | CAA record | Alan adına hangi kuruluşların sertifika verebileceğini belirten DNS kaydı. | dijital-sertifika
CAPTCHA | CAPTCHA | İnsan ile otomatik programı ayırmaya çalışan doğrulama. | kaba-kuvvet
CDN | Content delivery network | İçeriği kullanıcıya yakın sunuculardan ileten dağıtık ağ. | ddos
CERT | Computer emergency response team | Siber olaylara müdahale eden ekiplerin uluslararası adı. | some
CIDR | CIDR | 10.0.0.0/24 gibi adres aralıklarını gösterme biçimi. | ag-bolumleme
CISO | Chief information security officer | Kurumun bilgi güvenliğinden sorumlu üst düzey yöneticisi. |
Clickjacking | Clickjacking | Kullanıcıyı görünmeyen bir düğmeye tıklatma yöntemi. | guvenlik-basliklari
Cookie | Cookie | Sitenin tarayıcıda sakladığı küçük veri. Oturum çoğunlukla bununla tanınır. | csrf
CORS | Cross-origin resource sharing | Bir sitenin başka sitelerden gelen betiklere hangi yanıtları okutacağını belirleyen kurallar. | guvenlik-basliklari
CSP | Content security policy | Sayfanın hangi kaynaklardan içerik yükleyebileceğini sınırlayan başlık. | guvenlik-basliklari
CVSS | Common vulnerability scoring system | Açıkların teknik önemini 0 ile 10 arasında puanlayan sistem. | cve
CWE | Common weakness enumeration | Yazılım zayıflıklarını türlerine göre sınıflandıran liste. | zafiyet
C2 | Command and control | Zararlı yazılımın emir aldığı ve veri gönderdiği merkez. | botnet
Damgalama | Timestamping | Verinin belirli tarihte var olduğunu kanıtlayan zaman damgası ekleme işlemi. | elektronik-imza
Dark web | Dark web | Özel yazılımla erişilen, arama motorlarında yer almayan ağ bölümü. |
Defacement | Defacement | Sitenin görünümünü izinsiz değiştirme saldırısı. |
Deepfake | Deepfake | Yapay zekâ ile üretilmiş gerçekçi sahte ses veya görüntü. | sosyal-muhendislik
Deneme yanılma sınırı | Rate limiting | Belirli sürede yapılabilecek istek sayısını sınırlama. | kaba-kuvvet
DevSecOps | DevSecOps | Güvenliği yazılım geliştirme sürecinin her adımına yerleştirme yaklaşımı. | owasp-top-10
DHCP | DHCP | Ağa bağlanan cihaza kendiliğinden IP adresi veren hizmet. | ag-bolumleme
DLP | Data loss prevention | Hassas verinin kurum dışına çıkışını denetleyen yöntem ve ürünler. | ic-tehdit
DMZ | Demilitarized zone | İnternete açık sunucuların iç ağdan ayrı tutulduğu bölüm. | ag-bolumleme
Drive-by indirme | Drive-by download | Yalnızca sayfayı açmakla zararlı dosyanın inmesi. | zararli-yazilim
Dumpster diving | Dumpster diving | Çöpe atılmış belge ve cihazlardan bilgi toplama. | sosyal-muhendislik
Erişim listesi | Access control list | Kimin hangi kaynağa ulaşabileceğini belirten kural listesi. | guvenlik-duvari
Exploit | Exploit | Bir açıktan yararlanmak için hazırlanmış kod veya yöntem. | zafiyet
FIDO2 | FIDO2 | Parolasız ve oltalamaya dayanıklı giriş için açık standart. | gecis-anahtari
Firmware | Firmware | Donanımın içinde çalışan ve onu yöneten temel yazılım. | rootkit
FTP | FTP | Dosya aktarım protokolü. Parolayı şifresiz gönderir, yerine SFTP kullanılmalıdır. |
Gölge BT | Shadow IT | Bilgi işlemin haberi olmadan kullanılan uygulama ve cihazlar. | saldiri-yuzeyi
Gri şapkalı | Grey hat | İzin almadan açık arayan, ama zarar vermek istemediğini söyleyen kişi. | etik-hacker
Güvenli önyükleme | Secure boot | Açılışta yalnızca imzalı yazılımın çalışmasına izin veren özellik. | rootkit
Güvenlik anahtarı | Security key | Girişte kullanılan küçük fiziksel doğrulama cihazı. | cok-adimli-dogrulama
Hacktivist | Hacktivist | Siyasi veya toplumsal bir amaçla siber eylem yapan kişi ya da grup. |
Hardening | Hardening | Gereksiz özellikleri kapatıp ayarları sıkılaştırarak sistemi sertleştirme. | saldiri-yuzeyi
HSM | Hardware security module | Şifreleme anahtarlarını dışarı çıkarmadan saklayan ve kullanan donanım. | acik-anahtarli-sifreleme
HSTS | HTTP strict transport security | Tarayıcıya siteye yalnızca şifreli bağlanmasını söyleyen başlık. | guvenlik-basliklari
IAM | Identity and access management | Kimlikleri ve yetkileri yaşam döngüsü boyunca yönetme işi. | tek-oturum-acma
ICS | Industrial control system | Üretim ve altyapı süreçlerini yöneten denetim sistemleri. | kritik-altyapi
IoC | Indicator of compromise | Bir sistemin ele geçirildiğine işaret eden iz. Adres, dosya özeti veya alan adı olabilir. | tehdit-istihbarati
IoT | Internet of things | İnternete bağlı kamera, sensör ve benzeri cihazlar. | botnet
IPsec | IPsec | Ağ katmanında şifreleme sağlayan ve VPN'lerde kullanılan protokol ailesi. | vpn
İmza tabanlı tespit | Signature-based detection | Bilinen kalıpları arayarak tehdit bulma yöntemi. | saldiri-tespit-sistemi
İz sürme | Threat hunting | Uyarı beklemeden ağda saldırgan izi arama çalışması. | apt
Jailbreak | Jailbreak | Telefonun üretici kısıtlarını kaldırma. Güvenlik korumalarını da zayıflatır. | casus-yazilim
JWT | JSON web token | Kullanıcı bilgisini imzalı biçimde taşıyan belirteç. İçeriği gizli değildir. | api-guvenligi
Karantina | Quarantine | Şüpheli dosya veya cihazın zarar veremeyeceği yere ayrılması. | nac
Kerberos | Kerberos | Dizin hizmetlerinde kullanılan, bilete dayalı kimlik doğrulama protokolü. | dizin-hizmeti
Keylogger | Keylogger | Basılan tuşları kaydeden yazılım veya donanım. | casus-yazilim
Kill chain | Cyber kill chain | Saldırıyı keşiften amaca kadar aşamalara ayıran model. | mitre-attack
Kripto madenciliği zararlısı | Cryptojacking | Cihazın gücünü izinsiz kripto para üretmek için kullanan yazılım. | zararli-yazilim
Kum havuzu | Sandbox | Şüpheli programın yalıtılmış ortamda çalıştırıldığı alan. | truva-ati
LDAP | LDAP | Dizin hizmetindeki bilgileri sorgulamak için kullanılan protokol. | dizin-hizmeti
MAC adresi | MAC address | Ağ kartının fabrika çıkışı kimliği. Değiştirilebildiği için kimlik kanıtı sayılmaz. | nac
Makro zararlısı | Macro malware | Ofis belgelerindeki makrolarla çalışan zararlı yazılım. | zararli-yazilim
MDM | Mobile device management | Kurum telefon ve tabletlerini merkezden yönetme sistemi. |
MTTD | Mean time to detect | Bir olayın fark edilmesine kadar geçen ortalama süre. | soc
MTTR | Mean time to respond | Olayın giderilmesine kadar geçen ortalama süre. | soc
MTA-STS | MTA-STS | E-posta sunucuları arasında şifreli iletimi zorunlu kılan kural. | spf-dkim-dmarc
NAT | Network address translation | İç adreslerin dışarıya tek veya az sayıda adresle çıkmasını sağlayan çeviri. | guvenlik-duvari
NIST CSF | NIST Cybersecurity Framework | Güvenlik çalışmalarını işlevlere ayıran yaygın çerçeve. | iso-27001
Nonce | Nonce | Yalnızca bir kez kullanılan sayı. Eski isteğin tekrarını önler. | csrf
OAuth | OAuth | Bir uygulamaya parolayı vermeden sınırlı erişim izni tanıma yöntemi. | tek-oturum-acma
OSINT | Open source intelligence | Herkese açık kaynaklardan bilgi toplama ve değerlendirme. | hedefli-oltalama
OT | Operational technology | Fiziksel süreci izleyen ve yöneten teknoloji. | kritik-altyapi
OTP | One-time password | Bir kez geçerli olan kısa süreli kod. | cok-adimli-dogrulama
Oturum çalma | Session hijacking | Açık bir oturumun kimliğini ele geçirerek kullanma. | bilgi-hirsizi
Parola püskürtme | Password spraying | Az sayıda yaygın parolayı çok sayıda hesapta deneme. | kaba-kuvvet
Payload | Payload | Saldırının asıl zararlı işi yapan bölümü. | zararli-yazilim
PCI DSS | PCI DSS | Kart bilgisi işleyen kuruluşların uyması gereken güvenlik standardı. | iso-27001
Pharming | Pharming | Kullanıcıyı, adresi doğru yazsa bile sahte siteye yönlendirme. | dns-zehirleme
PKI | Public key infrastructure | Sertifikaların üretilmesini ve doğrulanmasını sağlayan yapı. | dijital-sertifika
PoC | Proof of concept | Açığın gerçek olduğunu gösteren örnek çalışma. | zafiyet
Port | Port | Bir adresteki farklı servisleri ayıran numara. | port-taramasi
Proxy | Proxy | İstekleri kullanıcı adına ileten ara sunucu. |
Quishing | Quishing | QR kodu ile yapılan oltalama. | oltalama
RADIUS | RADIUS | Ağa bağlanan kullanıcıyı merkezden doğrulayan protokol. | nac
RAID | RAID | Diskleri birlikte kullanarak arızaya dayanıklılık sağlama. Yedek değildir. | yedekleme
RAT | Remote access trojan | Saldırgana uzaktan denetim veren truva atı. | truva-ati
RBAC | Role-based access control | Yetkiyi kişiye değil role bağlama yöntemi. | en-az-yetki
RCE | Remote code execution | Uzaktan kod çalıştırmaya izin veren açık türü. En tehlikelilerdendir. | zafiyet
RDP | Remote desktop protocol | Uzak masaüstü protokolü. İnternete doğrudan açılmamalıdır. | fidye-yazilimi
Regülasyon | Regulation | Bir alanı düzenleyen bağlayıcı kurallar bütünü. | siber-guvenlik-kanunu
RPO | Recovery point objective | Kabul edilebilir en fazla veri kaybı süresi. | is-surekliligi
RTO | Recovery time objective | Sistemin en geç ne kadar sürede geri dönmesi gerektiği. | is-surekliligi
SBOM | Software bill of materials | Yazılımın içindeki bileşenlerin listesi. | tedarik-zinciri-saldirisi
SCADA | SCADA | Dağınık tesisleri merkezden izleme ve denetleme sistemi. | kritik-altyapi
SFTP | SFTP | SSH üzerinden çalışan güvenli dosya aktarım yöntemi. |
SIM değiştirme | SIM swapping | Telefon numarasını başka SIM karta taşıtarak SMS kodlarını ele geçirme. | cok-adimli-dogrulama
Siyah şapkalı | Black hat | Yetkisiz ve kötü niyetli çalışan saldırgan. | etik-hacker
Smishing | Smishing | SMS ile yapılan oltalama. | oltalama
SNMP | SNMP | Ağ cihazlarını izlemek için kullanılan protokol. Eski sürümleri şifresizdir. |
SOAR | SOAR | Uyarılara verilecek yanıtı otomatikleştiren sistem. | soc
Spam | Spam | İstenmeyen toplu ileti. | spf-dkim-dmarc
Spoofing | Spoofing | Adres, numara veya kimliği taklit etme. | ortadaki-adam
SSH | SSH | Sunuculara şifreli uzaktan bağlanma protokolü. | acik-anahtarli-sifreleme
SSL | SSL | TLS'in artık kullanılmayan eski hali. Adı günlük dilde yaşamaya devam ediyor. | tls
Steganografi | Steganography | Bilgiyi resim gibi başka bir verinin içine gizleme. |
Subnet | Subnet | Büyük bir ağın alt bölümü. | ag-bolumleme
Syslog | Syslog | Cihazların kayıt göndermek için kullandığı yaygın yöntem. | kayit-yonetimi
Tailgating | Tailgating | Yetkili kişinin arkasından kapıdan geçerek binaya girme. | sosyal-muhendislik
Tersine mühendislik | Reverse engineering | Bir programın nasıl çalıştığını, koduna sahip olmadan çözümleme. | zararli-yazilim
Tehdit | Threat | Zarar verme ihtimali taşıyan kişi, olay veya durum. | risk
Tehdit modelleme | Threat modeling | Sistemi kurmadan önce nasıl saldırılabileceğini planlı biçimde düşünme. | risk
TLP | Traffic light protocol | Paylaşılan bilginin kimlere iletilebileceğini renklerle belirtme yöntemi. | tehdit-istihbarati
Token | Token | Kimliği veya yetkiyi temsil eden dijital belirteç. | api-guvenligi
Tor | Tor | Trafiği birkaç durak üzerinden geçirerek kaynağı gizleyen ağ. |
TOTP | Time-based one-time password | Zamana göre değişen, uygulamanın ürettiği doğrulama kodu. | cok-adimli-dogrulama
TPM | Trusted platform module | Bilgisayardaki anahtarları koruyan güvenlik yongası. | sifreleme
Typosquatting | Typosquatting | Yazım hatasına benzeyen alan adları alarak ziyaretçi çekme. | oltalama
UEBA | User and entity behavior analytics | Kullanıcı ve cihaz davranışındaki sapmaları bulan çözümleme. | siem
Vishing | Vishing | Telefon aramasıyla yapılan oltalama. | sosyal-muhendislik
Watering hole | Watering hole | Hedefin sık ziyaret ettiği siteyi ele geçirerek bekleme. | apt
Whaling | Whaling | Üst düzey yöneticileri hedefleyen oltalama. | hedefli-oltalama
Whitelist | Allowlist | Yalnızca listedekine izin verme yaklaşımı. | truva-ati
Wiper | Wiper | Amacı veriyi geri dönülmez biçimde silmek olan zararlı. | notpetya
WPA3 | WPA3 | Kablosuz ağ şifrelemesinin güncel standardı. | kablosuz-ag-guvenligi
XDR | Extended detection and response | Uç nokta, ağ, e-posta ve kimlik kayıtlarını birleştiren tespit yaklaşımı. | edr
Yanlış pozitif | False positive | Zararsız bir durum için üretilen uyarı. | saldiri-tespit-sistemi
Yanlış negatif | False negative | Gerçek bir tehdidin görülmemesi. | saldiri-tespit-sistemi
Yönlendirici | Router | Farklı ağlar arasında trafiği ileten cihaz. | vlan
Zombi | Zombie | Botnet'e katılmış, uzaktan yönetilen cihaz. | botnet
`;
export type Terim = { ad: string; en: string; metin: string; madde?: string };
export const SOZLUK: Terim[] = HAM.trim().split("\n").map((s) => { const [ad, en, metin, md] = s.split("|").map((x) => x.trim()); return { ad, en, metin, ...(md ? { madde: md } : {}) }; }).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
