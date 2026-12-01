/* ===== Mode B rule texts (ar, en, zh, ja, fr, de) + fix examples ===== */
Object.assign(RT, {
  'dns-spf-missing': {
    ar: ["لا يوجد سجل SPF", "بدون سجل SPF يستطيع أي خادم إرسال بريد يدّعي أنه من هذا النطاق، مما يسهّل التصيّد وانتحال الهوية.", "انشر سجل TXT على النطاق يسرد خوادم البريد المصرّح لها وينتهي بـ -all، مثل: v=spf1 include:_spf.your-mail-provider.com -all."],
    en: ["No SPF record", "Without an SPF record, any server can send email that claims to come from this domain, which makes phishing and spoofing easy.", "Publish a TXT record on the domain that lists your authorized mail senders and ends with -all, for example v=spf1 include:_spf.your-mail-provider.com -all."],
    zh: ["缺少 SPF 记录", "没有 SPF 记录时，任何服务器都可以发送声称来自该域名的邮件，使钓鱼和邮件伪造变得容易。", "在域名上发布一条 TXT 记录，列出授权的发信服务器并以 -all 结尾，例如：v=spf1 include:_spf.your-mail-provider.com -all。"],
    ja: ["SPF レコードがありません", "SPF レコードがないと、任意のサーバーがこのドメインを名乗ってメールを送信でき、フィッシングやなりすましが容易になります。", "認可した送信元を列挙し -all で終わる TXT レコードをドメインに公開してください。例：v=spf1 include:_spf.your-mail-provider.com -all"],
    fr: ["Aucun enregistrement SPF", "Sans enregistrement SPF, n'importe quel serveur peut envoyer des e-mails prétendant venir de ce domaine, ce qui facilite l'hameçonnage et l'usurpation.", "Publiez un enregistrement TXT sur le domaine listant vos expéditeurs autorisés et se terminant par -all, par exemple : v=spf1 include:_spf.your-mail-provider.com -all."],
    de: ["Kein SPF-Eintrag", "Ohne SPF-Eintrag kann jeder Server E-Mails versenden, die angeblich von dieser Domain stammen. Das erleichtert Phishing und Spoofing.", "Veröffentlichen Sie einen TXT-Eintrag für die Domain, der Ihre autorisierten Mailserver auflistet und mit -all endet, z. B. v=spf1 include:_spf.your-mail-provider.com -all."]
  },
  'dns-spf-weak': {
    ar: ["سياسة SPF ضعيفة", "لا ينتهي سجل SPF بـ -all الصارمة (يستخدم +all أو ?all أو ~all أو لا يحتوي قاعدة ختامية)، لذلك قد تقبل الخوادم المستقبِلة بريداً من خوادم غير مصرّح لها.", "أنهِ السجل بـ -all بعد إدراج كل المرسلين الشرعيين. استخدم ~all مؤقتاً أثناء الاختبار فقط، ولا تستخدم +all أبداً."],
    en: ["Weak SPF policy", "The SPF record does not end with a strict -all (it uses +all, ?all, ~all or has no terminal rule), so receivers may still accept mail from unauthorized servers.", "End the record with -all once all legitimate senders are listed. Use ~all only temporarily while testing, and never +all."],
    zh: ["SPF 策略过弱", "SPF 记录没有以严格的 -all 结尾（使用了 +all、?all、~all，或没有结尾规则），收件方仍可能接受来自未授权服务器的邮件。", "列全合法发信方后以 -all 结尾。~all 仅可在测试期间临时使用，切勿使用 +all。"],
    ja: ["弱い SPF ポリシー", "SPF レコードが厳格な -all で終わっていない（+all、?all、~all を使用、または終端ルールなし）ため、受信側が未認可サーバーからのメールを受け入れる可能性があります。", "正規の送信元をすべて列挙したら -all で終わらせてください。~all はテスト中の一時的な使用に限り、+all は決して使わないでください。"],
    fr: ["Politique SPF faible", "L'enregistrement SPF ne se termine pas par un -all strict (il utilise +all, ?all, ~all ou n'a pas de règle finale) ; les destinataires peuvent donc accepter du courrier de serveurs non autorisés.", "Terminez l'enregistrement par -all une fois tous les expéditeurs légitimes listés. N'utilisez ~all que temporairement pendant les tests, et jamais +all."],
    de: ["Schwache SPF-Richtlinie", "Der SPF-Eintrag endet nicht mit einem strikten -all (er nutzt +all, ?all, ~all oder hat keine abschließende Regel), sodass Empfänger Mails von nicht autorisierten Servern evtl. weiterhin akzeptieren.", "Den Eintrag mit -all beenden, sobald alle legitimen Absender aufgeführt sind. ~all nur vorübergehend zum Testen, +all niemals verwenden."]
  },
  'dns-dmarc-missing': {
    ar: ["لا يوجد سجل DMARC", "بدون DMARC لا تملك الخوادم المستقبِلة سياسة للتعامل مع البريد الذي يفشل في مطابقة SPF/DKIM، ولا تصلك تقارير عن إساءة استخدام نطاقك.", "انشر سجل TXT عند _dmarc.نطاقك، وابدأ بـ p=none مع عنوان تقارير rua، ثم انتقل إلى p=quarantine ثم p=reject."],
    en: ["No DMARC record", "Without DMARC, receivers have no policy for mail that fails SPF/DKIM alignment, and you get no reports about abuse of your domain.", "Publish a TXT record at _dmarc.yourdomain, start with p=none and a rua report address, then move to p=quarantine and p=reject."],
    zh: ["缺少 DMARC 记录", "没有 DMARC 时，收件方对未通过 SPF/DKIM 对齐的邮件没有处理策略，你也无法收到域名被滥用的报告。", "在 _dmarc.你的域名 发布 TXT 记录：先用 p=none 并设置 rua 报告地址，然后逐步提升到 p=quarantine 和 p=reject。"],
    ja: ["DMARC レコードがありません", "DMARC がないと、SPF/DKIM のアライメントに失敗したメールの扱いを受信側に指示できず、ドメインの悪用に関するレポートも得られません。", "_dmarc.ドメイン に TXT レコードを公開してください。まず p=none と rua レポート宛先で開始し、p=quarantine、p=reject へ段階的に移行します。"],
    fr: ["Aucun enregistrement DMARC", "Sans DMARC, les destinataires n'ont aucune consigne pour le courrier qui échoue à l'alignement SPF/DKIM, et vous ne recevez aucun rapport sur les abus de votre domaine.", "Publiez un enregistrement TXT sur _dmarc.votredomaine : commencez par p=none avec une adresse de rapports rua, puis passez à p=quarantine et p=reject."],
    de: ["Kein DMARC-Eintrag", "Ohne DMARC haben Empfänger keine Vorgabe für Mails, die SPF/DKIM-Alignment nicht bestehen, und Sie erhalten keine Berichte über Missbrauch Ihrer Domain.", "Veröffentlichen Sie einen TXT-Eintrag unter _dmarc.ihredomain: mit p=none und einer rua-Berichtsadresse beginnen, dann auf p=quarantine und p=reject erhöhen."]
  },
  'dns-dmarc-monitor': {
    ar: ["سياسة DMARC للمراقبة فقط (p=none)", "تقتصر p=none على جمع التقارير؛ أما البريد المنتحَل الذي يفشل في المصادقة فيظل يُسلَّم.", "راجع التقارير المجمّعة، وأصلح إعدادات المرسلين الشرعيين، ثم فعّل الإنفاذ بـ p=quarantine وأخيراً p=reject."],
    en: ["DMARC policy is monitor-only (p=none)", "p=none only collects reports; spoofed mail that fails authentication is still delivered.", "Review the aggregate reports, fix legitimate senders, then enforce with p=quarantine and finally p=reject."],
    zh: ["DMARC 策略仅为监控（p=none）", "p=none 只收集报告，未通过认证的伪造邮件仍会被投递。", "查看汇总报告，修正合法发信方，然后用 p=quarantine 强制执行，最终升级为 p=reject。"],
    ja: ["DMARC ポリシーが監視のみ（p=none）", "p=none はレポートを収集するだけで、認証に失敗したなりすましメールも配信されます。", "集計レポートを確認して正規の送信元を修正し、p=quarantine で適用を開始して、最終的に p=reject にしてください。"],
    fr: ["Politique DMARC en simple surveillance (p=none)", "p=none ne fait que collecter des rapports ; le courrier usurpé qui échoue à l'authentification est tout de même livré.", "Examinez les rapports agrégés, corrigez les expéditeurs légitimes, puis appliquez la politique avec p=quarantine et enfin p=reject."],
    de: ["DMARC-Richtlinie nur zur Überwachung (p=none)", "p=none sammelt nur Berichte; gefälschte Mails, die die Authentifizierung nicht bestehen, werden weiterhin zugestellt.", "Aggregatberichte prüfen, legitime Absender korrigieren, dann mit p=quarantine und schließlich p=reject durchsetzen."]
  },
  'dns-caa-missing': {
    ar: ["لا يوجد سجل CAA", "يحدد سجل CAA الجهات المصدِّرة للشهادات المسموح لها بإصدار شهادات للنطاق. وبدونه تستطيع أي جهة إصدار شهادة له.", "أضف سجلات CAA تسمّي جهة الإصدار لديك، مثل 0 issue \"letsencrypt.org\"، مع جهة اتصال iodef لتقارير المخالفات."],
    en: ["No CAA record", "A CAA record restricts which certificate authorities may issue certificates for the domain. Without it, any CA can issue one.", "Add CAA records naming your CA, for example 0 issue \"letsencrypt.org\", and an iodef contact for violation reports."],
    zh: ["缺少 CAA 记录", "CAA 记录用于限制哪些证书颁发机构可以为该域名签发证书。没有它，任何 CA 都可以签发。", "添加指定你所用 CA 的 CAA 记录，例如 0 issue \"letsencrypt.org\"，并设置 iodef 联系方式以接收违规报告。"],
    ja: ["CAA レコードがありません", "CAA レコードは、ドメインの証明書を発行できる認証局を制限します。ないと、どの認証局でも発行できてしまいます。", "利用する認証局を指定した CAA レコード（例：0 issue \"letsencrypt.org\"）と、違反通知用の iodef 連絡先を追加してください。"],
    fr: ["Aucun enregistrement CAA", "Un enregistrement CAA limite les autorités de certification autorisées à émettre des certificats pour le domaine. Sans lui, n'importe quelle AC peut en émettre.", "Ajoutez des enregistrements CAA désignant votre AC, par exemple 0 issue \"letsencrypt.org\", ainsi qu'un contact iodef pour les signalements."],
    de: ["Kein CAA-Eintrag", "Ein CAA-Eintrag beschränkt, welche Zertifizierungsstellen Zertifikate für die Domain ausstellen dürfen. Ohne ihn kann jede CA eines ausstellen.", "CAA-Einträge mit Ihrer CA ergänzen, z. B. 0 issue \"letsencrypt.org\", sowie einen iodef-Kontakt für Verstoßmeldungen."]
  },
  'ct-exposed-subdomain': {
    ar: ["نطاق فرعي حساس المظهر في سجلات الشهادات", "تسرد سجلات الشهادات العامة هذا الاسم. أسماء مثل staging أو admin أو الأدوات الداخلية تكشف سطح الهجوم وغالباً ما تكون أقل حماية من بيئة الإنتاج.", "احذف سجلات DNS والشهادات للمضيفات غير المستخدمة، وضع الأدوات الداخلية خلف تسجيل دخول موحّد أو VPN، وتجنب كشف أسماء البيئات في أسماء المضيفات العامة."],
    en: ["Sensitive-looking subdomain in certificate logs", "Public certificate logs list this hostname. Names like staging, admin or internal tools reveal attack surface and are often less protected than production.", "Remove DNS records and certificates for unused hosts, put internal tools behind SSO or a VPN, and avoid revealing environment names in public hostnames."],
    zh: ["证书日志中出现疑似敏感的子域名", "公开的证书日志列出了该主机名。staging、admin 或内部工具之类的名称暴露了攻击面，且通常比生产环境防护更弱。", "删除未使用主机的 DNS 记录和证书，把内部工具放在 SSO 或 VPN 之后，并避免在公开主机名中暴露环境名称。"],
    ja: ["証明書ログに機微と思われるサブドメイン", "公開の証明書ログにこのホスト名が載っています。staging、admin、内部ツールなどの名前は攻撃対象領域を示し、本番より保護が弱いことが少なくありません。", "未使用ホストの DNS レコードと証明書を削除し、内部ツールは SSO か VPN の背後に置き、公開ホスト名で環境名を明かさないでください。"],
    fr: ["Sous-domaine à l'apparence sensible dans les journaux de certificats", "Les journaux de transparence des certificats listent publiquement ce nom d'hôte. Des noms comme staging, admin ou des outils internes révèlent la surface d'attaque et sont souvent moins protégés que la production.", "Supprimez les enregistrements DNS et certificats des hôtes inutilisés, placez les outils internes derrière un SSO ou un VPN et évitez de révéler les noms d'environnement dans les noms d'hôte publics."],
    de: ["Sensibel wirkende Subdomain in Zertifikatsprotokollen", "Öffentliche Zertifikatsprotokolle listen diesen Hostnamen auf. Namen wie staging, admin oder interne Tools zeigen Angriffsfläche und sind oft schlechter geschützt als die Produktion.", "DNS-Einträge und Zertifikate ungenutzter Hosts entfernen, interne Tools hinter SSO oder VPN legen und Umgebungsnamen nicht in öffentlichen Hostnamen preisgeben."]
  },
  'ct-cert-expiry': {
    ar: ["شهادة منتهية أو على وشك الانتهاء", "أحدث شهادة عامة تغطي هذا المضيف منتهية أو ستنتهي خلال 14 يوماً. ستعرض المتصفحات أخطاء أمنية وقد يعتاد المستخدمون على تجاهل التحذيرات.", "جدّد الشهادة الآن وأتمت التجديد (مثل ACME/certbot مع خطاف نشر)، وراقب تواريخ الانتهاء."],
    en: ["Certificate expired or expiring soon", "The newest public certificate covering this host has expired or will expire within 14 days. Browsers will show security errors and users may be trained to click through warnings.", "Renew the certificate now and automate renewal (for example ACME/certbot with a deploy hook). Monitor expiry dates."],
    zh: ["证书已过期或即将过期", "覆盖该主机的最新公开证书已过期，或将在 14 天内过期。浏览器会显示安全错误，用户也可能养成忽略警告的习惯。", "立即续期证书并自动化续期流程（例如带部署钩子的 ACME/certbot），同时监控到期日期。"],
    ja: ["証明書の期限切れ、または期限間近", "このホストを対象とする最新の公開証明書は、すでに期限切れか 14 日以内に期限が切れます。ブラウザーにセキュリティエラーが表示され、利用者が警告を無視する習慣がつく恐れがあります。", "直ちに証明書を更新し、更新を自動化してください（例：デプロイフック付きの ACME/certbot）。有効期限も監視します。"],
    fr: ["Certificat expiré ou bientôt expiré", "Le certificat public le plus récent couvrant cet hôte a expiré ou expirera dans les 14 jours. Les navigateurs afficheront des erreurs de sécurité et les utilisateurs risquent de s'habituer à ignorer les alertes.", "Renouvelez le certificat maintenant et automatisez le renouvellement (par exemple ACME/certbot avec un hook de déploiement). Surveillez les dates d'expiration."],
    de: ["Zertifikat abgelaufen oder läuft bald ab", "Das neueste öffentliche Zertifikat für diesen Host ist abgelaufen oder läuft innerhalb von 14 Tagen ab. Browser zeigen Sicherheitsfehler, und Nutzer gewöhnen sich womöglich daran, Warnungen zu ignorieren.", "Zertifikat jetzt erneuern und die Erneuerung automatisieren (z. B. ACME/certbot mit Deploy-Hook). Ablaufdaten überwachen."]
  }
});

Object.assign(FIXCODE, {
  'dns-spf-missing': { any: 'example.com.  IN  TXT  "v=spf1 include:_spf.your-mail-provider.com -all"' },
  'dns-spf-weak': { any: 'example.com.  IN  TXT  "v=spf1 include:_spf.your-mail-provider.com -all"\n; -all = reject everything not listed (never +all)' },
  'dns-dmarc-missing': { any: '_dmarc.example.com.  IN  TXT  "v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com; adkim=s; aspf=s"' },
  'dns-dmarc-monitor': { any: '_dmarc.example.com.  IN  TXT  "v=DMARC1; p=reject; pct=100; rua=mailto:dmarc@example.com"' },
  'dns-caa-missing': { any: 'example.com.  IN  CAA  0 issue "letsencrypt.org"\nexample.com.  IN  CAA  0 iodef "mailto:security@example.com"' },
  'ct-exposed-subdomain': { any: '; delete the record if the host is unused, otherwise require SSO / VPN\nstaging.example.com.  IN  A  203.0.113.10   ; <- remove' },
  'ct-cert-expiry': { any: 'certbot renew --deploy-hook "systemctl reload nginx"\nopenssl x509 -enddate -noout -in fullchain.pem' }
});

// 'any' wins for rules that have language-neutral examples
fixExample = function (id, ext) {
  const m = FIXCODE[id] || {};
  if (m.any) return m.any;
  const fam = fixFamily(ext);
  return m[fam] || m.js || m.php || m.py || Object.values(m)[0] || '';
};
