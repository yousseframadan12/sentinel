/* ===== Vulnerability titles, descriptions and remediation guides (ar, en, zh, ja, fr, de) ===== */
const FIXG = {
  secret: {
    ar: "أبطل بيانات الاعتماد هذه وأنشئ بديلاً لها، وأزلها من الشيفرة وسجل git، وحمّلها من متغير بيئة أو مدير أسرار.",
    en: "Revoke and rotate this credential, remove it from the code and git history, and load it from an environment variable or secret manager.",
    zh: "吊销并轮换该凭据，从代码和 git 历史中移除，并通过环境变量或密钥管理服务加载。",
    ja: "この認証情報を無効化してローテーションし、コードと git 履歴から削除して、環境変数またはシークレットマネージャーから読み込んでください。",
    fr: "Révoquez et renouvelez cet identifiant, retirez-le du code et de l'historique git, puis chargez-le depuis une variable d'environnement ou un gestionnaire de secrets.",
    de: "Diese Zugangsdaten widerrufen und erneuern, aus Code und Git-Historie entfernen und aus einer Umgebungsvariable oder einem Secret-Manager laden."
  }
};

// RT[ruleId][lang] = [title, description, remediation?]  (remediation falls back to FIXG[fixGroup])
const RT = {
  'aws-key': {
    ar: ["مفتاح وصول AWS مكشوف", "مفتاح AWS مكتوب داخل الشيفرة يمنح أي شخص لديه المصدر وصولاً إلى حساب السحابة. تلتقط الروبوتات المفاتيح المنشورة في المستودعات خلال دقائق.", "أبطل المفتاح وأنشئ بديلاً له فوراً، واحذفه من سجل git، وحمّل بيانات الاعتماد من دور IAM أو من متغيرات البيئة أو مدير الأسرار."],
    en: ["AWS access key exposed", "A hardcoded AWS access key or secret grants anyone with the source cloud account access. Credentials in repositories are harvested by bots within minutes.", "Revoke and rotate the key now, remove it from git history, and load credentials from an IAM role or environment/secret manager."],
    zh: ["AWS 访问密钥泄露", "硬编码的 AWS 访问密钥会让任何拿到源码的人访问云账户。代码仓库中的凭据通常几分钟内就会被机器人抓取。", "立即吊销并轮换该密钥，从 git 历史中清除，并改用 IAM 角色或环境变量/密钥管理服务加载凭据。"],
    ja: ["AWS アクセスキーの露出", "ハードコードされた AWS キーがあると、ソースを入手した誰もがクラウドアカウントにアクセスできます。リポジトリ上の認証情報は数分でボットに収集されます。", "直ちにキーを無効化してローテーションし、git 履歴から削除したうえで、IAM ロールまたは環境変数/シークレットマネージャーから認証情報を読み込んでください。"],
    fr: ["Clé d'accès AWS exposée", "Une clé AWS écrite en dur donne accès au compte cloud à quiconque dispose du code source. Les robots récupèrent les identifiants publiés dans les dépôts en quelques minutes.", "Révoquez et renouvelez la clé immédiatement, supprimez-la de l'historique git et chargez les identifiants depuis un rôle IAM, les variables d'environnement ou un gestionnaire de secrets."],
    de: ["AWS-Zugriffsschlüssel offengelegt", "Ein fest eingetragener AWS-Schlüssel gibt jedem mit Zugriff auf den Quellcode Zugang zum Cloud-Konto. Bots greifen Zugangsdaten in Repositories innerhalb von Minuten ab.", "Schlüssel sofort widerrufen und erneuern, aus der Git-Historie entfernen und Zugangsdaten über eine IAM-Rolle, Umgebungsvariablen oder einen Secret-Manager laden."]
  },
  'google-api': {
    fixGroup: 'secret',
    ar: ["مفتاح Google API مكشوف", "يمكن إساءة استخدام مفاتيح Google API الموجودة في الشيفرة لاستهلاك الحصة المخصصة لك أو زيادة الفواتير أو الوصول إلى خدمات Google الأخرى المفعّلة."],
    en: ["Google API key exposed", "Google API keys in source code can be abused to consume your quota, run up billing, or reach other enabled Google services."],
    zh: ["Google API 密钥泄露", "源码中的 Google API 密钥可能被滥用，耗尽配额、产生高额费用，或访问其他已启用的 Google 服务。"],
    ja: ["Google API キーの露出", "ソースコード内の Google API キーは、クォータの消費、課金の増大、他の有効な Google サービスへのアクセスに悪用される恐れがあります。"],
    fr: ["Clé d'API Google exposée", "Une clé d'API Google présente dans le code peut être détournée pour épuiser votre quota, faire grimper la facture ou accéder à d'autres services Google activés."],
    de: ["Google-API-Schlüssel offengelegt", "Google-API-Schlüssel im Quellcode können missbraucht werden, um Ihr Kontingent aufzubrauchen, Kosten zu verursachen oder auf andere aktivierte Google-Dienste zuzugreifen."]
  },
  'stripe-key': {
    fixGroup: 'secret',
    ar: ["مفتاح Stripe السري الحي مكشوف", "يتيح مفتاح Stripe السري الحي إنشاء عمليات دفع وإصدار استردادات وقراءة بيانات العملاء."],
    en: ["Stripe live secret key exposed", "A live Stripe secret key allows creating charges, issuing refunds and reading customer data."],
    zh: ["Stripe 生产环境密钥泄露", "Stripe 生产密钥可用于发起扣款、退款并读取客户数据。"],
    ja: ["Stripe 本番シークレットキーの露出", "本番用の Stripe シークレットキーがあると、決済の作成、返金、顧客データの閲覧が可能になります。"],
    fr: ["Clé secrète Stripe de production exposée", "Une clé secrète Stripe de production permet de créer des paiements, d'émettre des remboursements et de lire les données clients."],
    de: ["Stripe-Live-Secret-Key offengelegt", "Ein Stripe-Live-Secret-Key erlaubt es, Zahlungen auszulösen, Erstattungen vorzunehmen und Kundendaten zu lesen."]
  },
  'github-token': {
    fixGroup: 'secret',
    ar: ["رمز GitHub مكشوف", "يمنح رمز الوصول الشخصي أو رمز OAuth الخاص بـ GitHub صلاحية الوصول إلى المستودعات باسم صاحبه، بما في ذلك الشيفرة الخاصة وأسرار CI."],
    en: ["GitHub token exposed", "A GitHub personal access or OAuth token grants repository access under the owner's identity, including private code and CI secrets."],
    zh: ["GitHub 令牌泄露", "GitHub 个人访问令牌或 OAuth 令牌会以所有者身份授予仓库访问权限，包括私有代码和 CI 机密。"],
    ja: ["GitHub トークンの露出", "GitHub のパーソナルアクセストークンや OAuth トークンは、所有者として非公開コードや CI のシークレットにアクセスできてしまいます。"],
    fr: ["Jeton GitHub exposé", "Un jeton d'accès personnel ou OAuth GitHub donne accès aux dépôts sous l'identité de son propriétaire, y compris au code privé et aux secrets CI."],
    de: ["GitHub-Token offengelegt", "Ein persönliches GitHub-Zugriffstoken oder OAuth-Token gewährt Repository-Zugriff im Namen des Besitzers, einschließlich privatem Code und CI-Secrets."]
  },
  'private-key': {
    ar: ["مفتاح خاص مضمَّن في الشيفرة", "يجب ألا يغادر المفتاح الخاص النظام الذي يملكه. أي شخص يحصل عليه يستطيع انتحال هوية الخادم أو فك تشفير الحركة المحمية.", "اعتبر المفتاح مخترقاً: أنشئ زوج مفاتيح جديداً، وألغِ الشهادة القديمة، وأزله من سجل git، وحمّل المفاتيح من مخزن أسرار وقت التشغيل."],
    en: ["Private key committed to source", "Private keys must never leave the system that owns them. Anyone holding this key can impersonate the server or decrypt protected traffic.", "Treat the key as compromised: generate a new key pair, revoke the old certificate, purge it from git history, and mount keys from a secret store at runtime."],
    zh: ["私钥被提交到源码中", "私钥绝不应离开其所属系统。任何持有该私钥的人都可以冒充服务器或解密受保护的流量。", "将该密钥视为已泄露：生成新的密钥对，吊销旧证书，从 git 历史中清除，并在运行时从密钥存储中挂载密钥。"],
    ja: ["秘密鍵がソースに含まれています", "秘密鍵は所有するシステムの外に出してはいけません。この鍵を持つ者はサーバーになりすましたり、保護された通信を復号したりできます。", "鍵は漏えいしたものとして扱ってください。新しい鍵ペアを生成し、古い証明書を失効させ、git 履歴から削除し、実行時にシークレットストアから鍵をマウントします。"],
    fr: ["Clé privée présente dans le code source", "Une clé privée ne doit jamais quitter le système qui la détient. Quiconque la possède peut usurper le serveur ou déchiffrer le trafic protégé.", "Considérez la clé comme compromise : générez une nouvelle paire, révoquez l'ancien certificat, purgez l'historique git et montez les clés depuis un coffre de secrets à l'exécution."],
    de: ["Privater Schlüssel im Quellcode", "Private Schlüssel dürfen das System, dem sie gehören, nie verlassen. Wer den Schlüssel besitzt, kann den Server imitieren oder geschützten Datenverkehr entschlüsseln.", "Schlüssel als kompromittiert behandeln: neues Schlüsselpaar erzeugen, altes Zertifikat widerrufen, aus der Git-Historie entfernen und Schlüssel zur Laufzeit aus einem Secret-Store einbinden."]
  },
  'jwt-secret': {
    fixGroup: 'secret',
    ar: ["سر توقيع JWT مكتوب داخل الشيفرة", "السر المستخدم في التوقيع إذا كان مخزناً في الشيفرة يتيح لأي شخص تزوير رموز صالحة وانتحال أي مستخدم بمن فيهم المشرفون."],
    en: ["Hardcoded JWT / signing secret", "A signing secret stored in code lets anyone forge valid tokens and impersonate any user, including administrators."],
    zh: ["硬编码的 JWT / 签名密钥", "存放在代码中的签名密钥会让任何人伪造有效令牌，冒充包括管理员在内的任何用户。"],
    ja: ["ハードコードされた JWT／署名シークレット", "コードに署名シークレットがあると、誰でも有効なトークンを偽造し、管理者を含む任意のユーザーになりすませます。"],
    fr: ["Secret JWT / de signature codé en dur", "Un secret de signature stocké dans le code permet à n'importe qui de forger des jetons valides et d'usurper n'importe quel utilisateur, administrateurs compris."],
    de: ["Fest codiertes JWT-/Signatur-Secret", "Ein im Code gespeichertes Signatur-Secret erlaubt es jedem, gültige Tokens zu fälschen und sich als beliebiger Benutzer, auch als Administrator, auszugeben."]
  },
  'db-conn': {
    fixGroup: 'secret',
    ar: ["سلسلة اتصال بقاعدة بيانات تتضمن بيانات اعتماد", "يتضمن عنوان الاتصال اسم مستخدم قاعدة البيانات وكلمة مرورها. أي شخص لديه الشيفرة يمكنه الاتصال بمخزن البيانات مباشرة."],
    en: ["Database connection string with credentials", "A connection URI embeds the database username and password. Anyone with the code can connect directly to the data store."],
    zh: ["包含凭据的数据库连接字符串", "连接 URI 内嵌了数据库用户名和密码，任何拿到代码的人都可以直接连接数据存储。"],
    ja: ["認証情報を含むデータベース接続文字列", "接続 URI にデータベースのユーザー名とパスワードが含まれています。コードを入手した人は誰でもデータストアに直接接続できます。"],
    fr: ["Chaîne de connexion à la base avec identifiants", "L'URI de connexion contient l'identifiant et le mot de passe de la base. Toute personne ayant le code peut se connecter directement au magasin de données."],
    de: ["Datenbank-Verbindungszeichenfolge mit Zugangsdaten", "Die Verbindungs-URI enthält Benutzername und Passwort der Datenbank. Jeder mit Zugriff auf den Code kann sich direkt mit dem Datenspeicher verbinden."]
  },
  'sql-password': {
    ar: ["كلمة مرور مكتوبة داخل SQL", "تُخزَّن كلمة المرور المكتوبة في سكربت SQL كنص صريح في نظام التحكم بالإصدارات وفي كل بيئة تنفذه.", "أنشئ الحساب دون كتابة كلمة المرور في الملف، وعيّنها من مدير الأسرار وقت النشر، واستخدم المصادقة المعتمدة على المفاتيح أو IAM متى أمكن."],
    en: ["Hardcoded password in SQL", "A password written in a SQL script is stored in plain text in version control and in every environment that runs it.", "Create the account without the literal password in the file; set it from a secret manager at deploy time, and use key- or IAM-based authentication where possible."],
    zh: ["SQL 中硬编码的密码", "写在 SQL 脚本中的密码会以明文保存在版本控制系统以及所有执行该脚本的环境中。", "不要在文件中写入明文密码来创建账户；在部署时从密钥管理服务设置密码，并尽可能使用基于密钥或 IAM 的认证。"],
    ja: ["SQL 内のハードコードされたパスワード", "SQL スクリプトに書かれたパスワードは、バージョン管理や実行されるすべての環境に平文で残ります。", "ファイルに平文パスワードを書かずにアカウントを作成し、デプロイ時にシークレットマネージャーから設定してください。可能であれば鍵または IAM ベースの認証を使います。"],
    fr: ["Mot de passe codé en dur dans le SQL", "Un mot de passe écrit dans un script SQL est stocké en clair dans le gestionnaire de versions et dans chaque environnement qui l'exécute.", "Créez le compte sans mot de passe littéral dans le fichier, définissez-le depuis un gestionnaire de secrets au déploiement et privilégiez l'authentification par clé ou IAM."],
    de: ["Fest codiertes Passwort in SQL", "Ein in einem SQL-Skript stehendes Passwort liegt im Klartext in der Versionsverwaltung und in jeder Umgebung, die das Skript ausführt.", "Konto ohne Klartextpasswort in der Datei anlegen, das Passwort beim Deployment aus einem Secret-Manager setzen und wenn möglich schlüssel- oder IAM-basierte Authentifizierung nutzen."]
  },
  'generic-secret': {
    fixGroup: 'secret',
    ar: ["كلمة مرور أو سر مكتوب داخل الشيفرة", "تُنسخ بيانات الاعتماد المضمَّنة في الشيفرة إلى كل نسخة وبناء ونسخة احتياطية، ولا يمكن تغييرها دون إعادة النشر."],
    en: ["Hardcoded password or secret", "Credentials committed to code are copied into every clone, build and backup, and cannot be rotated without a redeploy."],
    zh: ["硬编码的密码或密钥", "提交到代码中的凭据会被复制到每个克隆、构建和备份中，且不重新部署就无法轮换。"],
    ja: ["ハードコードされたパスワード／シークレット", "コードに含まれた認証情報はすべてのクローン、ビルド、バックアップに複製され、再デプロイなしにはローテーションできません。"],
    fr: ["Mot de passe ou secret codé en dur", "Les identifiants inscrits dans le code sont copiés dans chaque clone, build et sauvegarde, et ne peuvent pas être renouvelés sans redéploiement."],
    de: ["Fest codiertes Passwort oder Secret", "Im Code abgelegte Zugangsdaten landen in jedem Klon, Build und Backup und lassen sich nur mit einem erneuten Deployment ändern."]
  },
  'high-entropy': {
    fixGroup: 'secret',
    ar: ["سلسلة عالية العشوائية (سر محتمل)", "تبدو هذه السلسلة عشوائية (إنتروبيا شانون {e} بت/حرف)، وهذا نمط شائع في مفاتيح API والرموز وكلمات المرور. تحقق مما إذا كانت بيانات اعتماد."],
    en: ["High-entropy string (possible secret)", "This string looks random (Shannon entropy {e} bits/char), which is typical of API keys, tokens and passwords. Verify whether it is a credential."],
    zh: ["高熵字符串（可能是密钥）", "该字符串看起来是随机的（香农熵 {e} 比特/字符），这是 API 密钥、令牌和密码的典型特征。请确认它是否为凭据。"],
    ja: ["高エントロピー文字列（シークレットの可能性）", "この文字列はランダムに見えます（シャノンエントロピー {e} ビット/文字）。API キー、トークン、パスワードによく見られる特徴です。認証情報かどうか確認してください。"],
    fr: ["Chaîne à forte entropie (secret possible)", "Cette chaîne semble aléatoire (entropie de Shannon {e} bits/caractère), ce qui est typique des clés d'API, jetons et mots de passe. Vérifiez s'il s'agit d'un identifiant."],
    de: ["Zeichenfolge mit hoher Entropie (mögliches Secret)", "Diese Zeichenfolge wirkt zufällig (Shannon-Entropie {e} Bit/Zeichen), wie es bei API-Schlüsseln, Tokens und Passwörtern typisch ist. Prüfen Sie, ob es sich um Zugangsdaten handelt."]
  },
  'sqli': {
    ar: ["حقن SQL عبر بناء الاستعلام بالنصوص", "تُدمج بيانات يتحكم بها المستخدم داخل عبارة SQL، فيستطيع المهاجم تعديل الاستعلام لقراءة البيانات أو تغييرها أو حذفها.", "استخدم الاستعلامات ذات المعاملات (Prepared Statements) ولا تبنِ عبارات SQL من نصوص. تحقق من أسماء الجداول والأعمدة بقائمة سماح."],
    en: ["SQL injection via string building", "User-controlled data is concatenated into a SQL statement, letting an attacker change the query to read, modify or delete data.", "Use parameterized queries / prepared statements and never build SQL from strings. Validate identifiers against an allow-list."],
    zh: ["通过字符串拼接导致 SQL 注入", "用户可控的数据被拼接进 SQL 语句，攻击者可借此修改查询来读取、修改或删除数据。", "使用参数化查询/预编译语句，切勿用字符串构造 SQL。标识符（表名、列名）应通过白名单校验。"],
    ja: ["文字列連結による SQL インジェクション", "ユーザーが制御できるデータが SQL 文に連結されており、攻撃者がクエリを書き換えてデータの読み取り・改ざん・削除を行えます。", "パラメータ化クエリ（プリペアドステートメント）を使い、文字列で SQL を組み立てないでください。識別子はホワイトリストで検証します。"],
    fr: ["Injection SQL par construction de chaîne", "Des données contrôlées par l'utilisateur sont concaténées dans une requête SQL, ce qui permet à un attaquant de la modifier pour lire, altérer ou supprimer des données.", "Utilisez des requêtes paramétrées / instructions préparées et ne construisez jamais du SQL à partir de chaînes. Validez les identifiants avec une liste d'autorisation."],
    de: ["SQL-Injection durch String-Verkettung", "Vom Benutzer kontrollierte Daten werden in eine SQL-Anweisung eingefügt, sodass ein Angreifer die Abfrage ändern und Daten lesen, verändern oder löschen kann.", "Parametrisierte Abfragen bzw. Prepared Statements verwenden und SQL nie aus Zeichenketten bauen. Bezeichner per Allowlist validieren."]
  },
  'cmd-exec': {
    ar: ["خطر حقن أوامر نظام التشغيل", "تشغيل أمر في الصدفة (shell) مبني من متغيرات يتيح للمهاجم إلحاق أوامره الخاصة (مثل ; أو &&) وتنفيذ شيفرة على الخادم.", "تجنب الصدفة: استدعِ البرنامج بمصفوفة وسائط، وتحقق من الوسائط بقائمة سماح، ولا تمرر مدخلات المستخدم الخام إلى exec أو system أو os.system."],
    en: ["OS command injection risk", "Running a shell command built from variables lets an attacker append their own commands (for example with ; or &&) and execute code on the server.", "Avoid the shell: call the program with an argument array, validate arguments against an allow-list and never pass raw user input to exec, system or os.system."],
    zh: ["操作系统命令注入风险", "执行由变量拼接而成的 shell 命令，攻击者可追加自己的命令（例如使用 ; 或 &&），在服务器上执行代码。", "避免使用 shell：以参数数组调用程序，用白名单校验参数，切勿把原始用户输入传给 exec、system 或 os.system。"],
    ja: ["OS コマンドインジェクションのリスク", "変数から組み立てたシェルコマンドを実行すると、攻撃者が ; や && などで任意のコマンドを追加し、サーバー上でコードを実行できます。", "シェルを避け、引数配列でプログラムを直接呼び出してください。引数はホワイトリストで検証し、生のユーザー入力を exec、system、os.system に渡さないでください。"],
    fr: ["Risque d'injection de commandes système", "Exécuter une commande shell construite à partir de variables permet à un attaquant d'ajouter ses propres commandes (par exemple avec ; ou &&) et d'exécuter du code sur le serveur.", "Évitez le shell : appelez le programme avec un tableau d'arguments, validez les arguments avec une liste d'autorisation et ne passez jamais d'entrée brute à exec, system ou os.system."],
    de: ["Risiko von OS-Command-Injection", "Wird ein aus Variablen gebauter Shell-Befehl ausgeführt, kann ein Angreifer eigene Befehle anhängen (etwa mit ; oder &&) und Code auf dem Server ausführen.", "Shell vermeiden: Programm mit Argumentliste aufrufen, Argumente per Allowlist prüfen und nie ungeprüfte Benutzereingaben an exec, system oder os.system übergeben."]
  },
  'code-eval': {
    ar: ["تنفيذ شيفرة ديناميكي (eval)", "تنفذ eval() والدوال المشابهة نصوصاً عشوائية على أنها شيفرة. إذا تأثر أي جزء منها بالمهاجم فسيتحول ذلك إلى تنفيذ شيفرة عن بُعد.", "أزل eval. حلّل البيانات باستخدام JSON.parse أو ast.literal_eval أو json_decode، واستخدم جداول بحث أو دوال صريحة بدلاً من تقييم النصوص."],
    en: ["Dynamic code evaluation (eval)", "eval() and similar functions execute arbitrary strings as code. If any part is attacker-influenced, this becomes remote code execution.", "Remove eval. Parse data with JSON.parse / ast.literal_eval / json_decode, and use explicit lookup tables or functions instead of evaluating strings."],
    zh: ["动态代码执行（eval）", "eval() 及类似函数会把任意字符串当作代码执行。只要其中任何部分受攻击者影响，就会演变为远程代码执行。", "移除 eval。用 JSON.parse / ast.literal_eval / json_decode 解析数据，用明确的查找表或函数取代字符串求值。"],
    ja: ["動的コード評価（eval）", "eval() などの関数は任意の文字列をコードとして実行します。一部でも攻撃者が影響できる場合、リモートコード実行につながります。", "eval を削除してください。データは JSON.parse / ast.literal_eval / json_decode で解析し、文字列の評価の代わりに明示的なルックアップテーブルや関数を使います。"],
    fr: ["Évaluation dynamique de code (eval)", "eval() et les fonctions similaires exécutent des chaînes arbitraires comme du code. Si une partie est influencée par un attaquant, cela devient une exécution de code à distance.", "Supprimez eval. Analysez les données avec JSON.parse / ast.literal_eval / json_decode et utilisez des tables de correspondance ou des fonctions explicites plutôt que d'évaluer des chaînes."],
    de: ["Dynamische Code-Auswertung (eval)", "eval() und ähnliche Funktionen führen beliebige Zeichenketten als Code aus. Kann ein Angreifer einen Teil beeinflussen, entsteht Remote Code Execution.", "eval entfernen. Daten mit JSON.parse / ast.literal_eval / json_decode parsen und statt Zeichenketten auszuwerten explizite Lookup-Tabellen oder Funktionen verwenden."]
  },
  'nosql': {
    ar: ["حقن NoSQL", "تمرير كائنات الطلب أو تعبيرات $where مباشرة إلى الاستعلام يتيح للمهاجمين حقن عوامل مثل {\"$ne\": null} لتجاوز المرشحات أو المصادقة.", "حوّل المدخلات إلى الأنواع الأولية المتوقعة، وتحقق منها بمخطط، واحذف المفاتيح التي تبدأ بـ $ (مثل express-mongo-sanitize)، وتجنب $where."],
    en: ["NoSQL injection", "Passing request objects or $where expressions straight into a query lets attackers inject operators such as {\"$ne\": null} to bypass filters or authentication.", "Cast inputs to expected primitive types, validate with a schema, strip keys starting with $ (e.g. express-mongo-sanitize) and avoid $where."],
    zh: ["NoSQL 注入", "把请求对象或 $where 表达式直接传入查询，攻击者就能注入 {\"$ne\": null} 之类的操作符来绕过过滤或认证。", "将输入转换为预期的基本类型，用 schema 校验，剔除以 $ 开头的键（如 express-mongo-sanitize），并避免使用 $where。"],
    ja: ["NoSQL インジェクション", "リクエストオブジェクトや $where 式をそのままクエリに渡すと、{\"$ne\": null} のような演算子を注入され、フィルターや認証を回避されます。", "入力を想定したプリミティブ型に変換し、スキーマで検証し、$ で始まるキーを除去（express-mongo-sanitize など）して、$where は避けてください。"],
    fr: ["Injection NoSQL", "Transmettre directement des objets de requête ou des expressions $where à une requête permet d'injecter des opérateurs comme {\"$ne\": null} pour contourner les filtres ou l'authentification.", "Convertissez les entrées en types primitifs attendus, validez-les avec un schéma, supprimez les clés commençant par $ (ex. express-mongo-sanitize) et évitez $where."],
    de: ["NoSQL-Injection", "Werden Request-Objekte oder $where-Ausdrücke direkt in eine Abfrage übernommen, können Angreifer Operatoren wie {\"$ne\": null} einschleusen und Filter oder Authentifizierung umgehen.", "Eingaben in die erwarteten primitiven Typen umwandeln, per Schema validieren, Schlüssel mit führendem $ entfernen (z. B. express-mongo-sanitize) und $where vermeiden."]
  },
  'xss-react': {
    ar: ["استخدام dangerouslySetInnerHTML", "يتجاوز React آلية الهروب المدمجة لهذه الخاصية. يؤدي HTML غير المعقَّم القادم من المستخدمين أو الواجهات البرمجية إلى هجمات البرمجة عبر المواقع (XSS).", "اعرض النص كعناصر أبناء عادية. وإذا لزم HTML فعقّمه أولاً بمكتبة موثوقة مثل DOMPurify."],
    en: ["dangerouslySetInnerHTML usage", "React skips its built-in escaping for this prop. Unsanitized HTML from users or APIs leads to cross-site scripting (XSS).", "Render text as normal children. When HTML is required, sanitize it first with a vetted library such as DOMPurify."],
    zh: ["使用 dangerouslySetInnerHTML", "React 对该属性不再进行内置转义。来自用户或 API 的未净化 HTML 会导致跨站脚本攻击（XSS）。", "以普通子节点渲染文本。确需使用 HTML 时，先用 DOMPurify 等可靠库进行净化。"],
    ja: ["dangerouslySetInnerHTML の使用", "この属性では React の組み込みエスケープが行われません。ユーザーや API 由来の未サニタイズ HTML はクロスサイトスクリプティング（XSS）を招きます。", "テキストは通常の子要素として描画してください。HTML が必要な場合は、DOMPurify などの信頼できるライブラリで先にサニタイズします。"],
    fr: ["Utilisation de dangerouslySetInnerHTML", "React n'applique plus son échappement intégré pour cette propriété. Du HTML non assaini provenant d'utilisateurs ou d'API conduit à une faille XSS.", "Affichez le texte comme des enfants normaux. Si le HTML est nécessaire, assainissez-le d'abord avec une bibliothèque éprouvée comme DOMPurify."],
    de: ["Verwendung von dangerouslySetInnerHTML", "React umgeht bei dieser Eigenschaft sein eingebautes Escaping. Nicht bereinigtes HTML von Nutzern oder APIs führt zu Cross-Site-Scripting (XSS).", "Text als normale Kinder rendern. Wird HTML benötigt, zuvor mit einer geprüften Bibliothek wie DOMPurify bereinigen."]
  },
  'xss-innerhtml': {
    ar: ["مَنفذ HTML غير آمن (innerHTML)", "إسناد نصوص إلى innerHTML أو outerHTML أو insertAdjacentHTML يجعل المتصفح يحللها على أنها وسوم. القيم المتأثرة بالمستخدم قد تنفذ سكربتات في متصفح الضحية.", "استخدم textContent أو واجهات DOM (createElement وsetAttribute) للبيانات غير الموثوقة، أو عقّم المدخلات بـ DOMPurify قبل إدراج HTML."],
    en: ["Unsafe HTML sink (innerHTML)", "Assigning strings to innerHTML, outerHTML or insertAdjacentHTML parses them as markup. User-influenced values can execute scripts in the victim's browser.", "Use textContent or DOM APIs (createElement, setAttribute) for untrusted data, or sanitize with DOMPurify before inserting HTML."],
    zh: ["不安全的 HTML 写入点（innerHTML）", "把字符串赋给 innerHTML、outerHTML 或 insertAdjacentHTML 会将其解析为标记。受用户影响的值可能在受害者浏览器中执行脚本。", "对不可信数据使用 textContent 或 DOM API（createElement、setAttribute），或在插入 HTML 前用 DOMPurify 净化。"],
    ja: ["安全でない HTML 挿入（innerHTML）", "innerHTML、outerHTML、insertAdjacentHTML に文字列を代入するとマークアップとして解釈されます。ユーザーが影響できる値は被害者のブラウザでスクリプトを実行させます。", "信頼できないデータには textContent や DOM API（createElement、setAttribute）を使うか、HTML を挿入する前に DOMPurify でサニタイズしてください。"],
    fr: ["Injection HTML dangereuse (innerHTML)", "Affecter des chaînes à innerHTML, outerHTML ou insertAdjacentHTML les interprète comme du balisage. Des valeurs influencées par l'utilisateur peuvent exécuter des scripts dans le navigateur de la victime.", "Utilisez textContent ou les API DOM (createElement, setAttribute) pour les données non fiables, ou assainissez avec DOMPurify avant d'insérer du HTML."],
    de: ["Unsichere HTML-Senke (innerHTML)", "Zuweisungen an innerHTML, outerHTML oder insertAdjacentHTML werden als Markup geparst. Vom Nutzer beeinflusste Werte können Skripte im Browser des Opfers ausführen.", "Für nicht vertrauenswürdige Daten textContent oder DOM-APIs (createElement, setAttribute) nutzen oder vor dem Einfügen von HTML mit DOMPurify bereinigen."]
  },
  'xss-docwrite': {
    ar: ["استخدام document.write()", "تحقن document.write وسوماً خاماً في الصفحة وهي منفذ XSS كلاسيكي، كما تعطّل تحليل الصفحة وتُعد قديمة.", "أنشئ العناصر عبر واجهة DOM وعيّن textContent، أو اعرض المحتوى عبر إطار عمل يهرّب المخرجات."],
    en: ["document.write() usage", "document.write injects raw markup into the page and is a classic XSS sink; it also blocks parsing and is deprecated.", "Create elements with the DOM API and set textContent, or render through a framework that escapes output."],
    zh: ["使用 document.write()", "document.write 会把原始标记注入页面，是典型的 XSS 入口，同时会阻塞解析且已被弃用。", "使用 DOM API 创建元素并设置 textContent，或通过会转义输出的框架来渲染。"],
    ja: ["document.write() の使用", "document.write は生のマークアップをページに挿入する典型的な XSS の入口で、パースをブロックし非推奨でもあります。", "DOM API で要素を作成して textContent を設定するか、出力をエスケープするフレームワークで描画してください。"],
    fr: ["Utilisation de document.write()", "document.write injecte du balisage brut dans la page ; c'est un vecteur XSS classique, qui bloque aussi l'analyse et est obsolète.", "Créez les éléments avec l'API DOM et définissez textContent, ou affichez via un framework qui échappe les sorties."],
    de: ["Verwendung von document.write()", "document.write fügt rohes Markup in die Seite ein und ist eine klassische XSS-Senke; zudem blockiert es das Parsen und ist veraltet.", "Elemente mit der DOM-API erzeugen und textContent setzen oder über ein Framework rendern, das Ausgaben escaped."]
  },
  'xss-unescaped': {
    ar: ["عرض مدخلات المستخدم دون تهريب", "طباعة بيانات الطلب مباشرة أو تعطيل التهريب التلقائي في القوالب يتيح تشغيل وسوم محقونة في المتصفح (XSS منعكس أو مخزَّن).", "هرّب المخرجات بحسب سياقها (htmlspecialchars أو Encode.forHtml أو التهريب التلقائي للقوالب) وأزل |safe و {!! !!} و <%- %> و mark_safe عن البيانات غير الموثوقة."],
    en: ["Unescaped output of user input", "Echoing request data or disabling template auto-escaping lets injected markup run in the browser (reflected or stored XSS).", "Escape output for its context (htmlspecialchars, Encode.forHtml, template auto-escape) and remove |safe, {!! !!}, <%- %> and mark_safe on untrusted data."],
    zh: ["未转义地输出用户输入", "直接输出请求数据或关闭模板自动转义，会让被注入的标记在浏览器中运行（反射型或存储型 XSS）。", "按上下文转义输出（htmlspecialchars、Encode.forHtml、模板自动转义），并在不可信数据上移除 |safe、{!! !!}、<%- %> 和 mark_safe。"],
    ja: ["ユーザー入力のエスケープなし出力", "リクエストデータをそのまま出力したり、テンプレートの自動エスケープを無効にしたりすると、注入されたマークアップがブラウザで実行されます（反射型／格納型 XSS）。", "出力はコンテキストに応じてエスケープし（htmlspecialchars、Encode.forHtml、テンプレートの自動エスケープ）、信頼できないデータに対する |safe、{!! !!}、<%- %>、mark_safe を取り除いてください。"],
    fr: ["Sortie non échappée d'une entrée utilisateur", "Afficher directement des données de requête ou désactiver l'échappement automatique des gabarits permet d'exécuter du balisage injecté dans le navigateur (XSS réfléchi ou stocké).", "Échappez la sortie selon son contexte (htmlspecialchars, Encode.forHtml, échappement automatique des gabarits) et retirez |safe, {!! !!}, <%- %> et mark_safe sur les données non fiables."],
    de: ["Nicht escapte Ausgabe von Benutzereingaben", "Das direkte Ausgeben von Request-Daten oder das Abschalten des Template-Auto-Escapings lässt eingeschleustes Markup im Browser laufen (reflektiertes oder gespeichertes XSS).", "Ausgaben kontextgerecht escapen (htmlspecialchars, Encode.forHtml, Template-Auto-Escaping) und |safe, {!! !!}, <%- %> sowie mark_safe bei nicht vertrauenswürdigen Daten entfernen."]
  },
  'weak-md5': {
    ar: ["خوارزمية تجزئة ضعيفة: MD5", "خوارزمية MD5 مكسورة: التصادمات سهلة وتجزئات كلمات المرور يمكن عكسها بجداول قوس قزح أو وحدات GPU خلال ثوانٍ.", "استخدم SHA-256 أو أقوى للتحقق من السلامة. أما كلمات المرور فاستخدم خوارزمية بطيئة مملّحة: Argon2id أو bcrypt أو scrypt."],
    en: ["Weak hash algorithm: MD5", "MD5 is broken: collisions are cheap and password hashes can be reversed with rainbow tables or GPUs in seconds.", "Use SHA-256 or better for integrity checks. For passwords use a slow salted algorithm: Argon2id, bcrypt or scrypt."],
    zh: ["弱哈希算法：MD5", "MD5 已被攻破：碰撞成本很低，密码哈希可借助彩虹表或 GPU 在数秒内还原。", "完整性校验请使用 SHA-256 或更强算法；密码请使用带盐的慢速算法：Argon2id、bcrypt 或 scrypt。"],
    ja: ["弱いハッシュアルゴリズム：MD5", "MD5 は破られています。衝突は容易に作れ、パスワードハッシュはレインボーテーブルや GPU で数秒のうちに復元できます。", "完全性チェックには SHA-256 以上を使用してください。パスワードには、ソルト付きの低速アルゴリズム（Argon2id、bcrypt、scrypt）を使います。"],
    fr: ["Algorithme de hachage faible : MD5", "MD5 est cassé : les collisions sont peu coûteuses et les empreintes de mots de passe se retrouvent en quelques secondes avec des tables arc-en-ciel ou des GPU.", "Utilisez SHA-256 ou mieux pour les contrôles d'intégrité. Pour les mots de passe, employez un algorithme lent avec sel : Argon2id, bcrypt ou scrypt."],
    de: ["Schwacher Hash-Algorithmus: MD5", "MD5 ist gebrochen: Kollisionen sind billig, und Passwort-Hashes lassen sich mit Rainbow-Tables oder GPUs in Sekunden umkehren.", "Für Integritätsprüfungen SHA-256 oder besser verwenden. Für Passwörter einen langsamen, gesalzenen Algorithmus nutzen: Argon2id, bcrypt oder scrypt."]
  },
  'weak-sha1': {
    ar: ["خوارزمية تجزئة ضعيفة: SHA-1", "خوارزمية SHA-1 مهجورة؛ توجد هجمات تصادم عملية عليها، وهي سريعة جداً لتخزين كلمات المرور.", "استخدم SHA-256 أو SHA-3 للسلامة والتواقيع. ولكلمات المرور استخدم Argon2id أو bcrypt أو scrypt."],
    en: ["Weak hash algorithm: SHA-1", "SHA-1 is deprecated; practical collision attacks exist, and it is too fast for storing passwords.", "Use SHA-256 or SHA-3 for integrity and signatures. For passwords use Argon2id, bcrypt or scrypt."],
    zh: ["弱哈希算法：SHA-1", "SHA-1 已被弃用，存在实际可行的碰撞攻击，且速度过快，不适合存储密码。", "完整性与签名请使用 SHA-256 或 SHA-3；密码请使用 Argon2id、bcrypt 或 scrypt。"],
    ja: ["弱いハッシュアルゴリズム：SHA-1", "SHA-1 は非推奨で、実用的な衝突攻撃が存在し、パスワード保存には高速すぎます。", "完全性や署名には SHA-256 または SHA-3 を使い、パスワードには Argon2id、bcrypt、scrypt を使用してください。"],
    fr: ["Algorithme de hachage faible : SHA-1", "SHA-1 est obsolète ; des attaques par collision pratiques existent et il est trop rapide pour stocker des mots de passe.", "Utilisez SHA-256 ou SHA-3 pour l'intégrité et les signatures. Pour les mots de passe, utilisez Argon2id, bcrypt ou scrypt."],
    de: ["Schwacher Hash-Algorithmus: SHA-1", "SHA-1 ist veraltet; praktische Kollisionsangriffe existieren, und es ist zu schnell zum Speichern von Passwörtern.", "Für Integrität und Signaturen SHA-256 oder SHA-3 verwenden. Für Passwörter Argon2id, bcrypt oder scrypt nutzen."]
  },
  'hardcoded-iv': {
    ar: ["ملح أو IV أو nonce ثابت في الشيفرة", "يُبطل الملح أو متجه التهيئة أو nonce الثابت الغرض منه: المدخلات المتطابقة تعطي مخرجات متطابقة وتصبح هجمات الجداول المحسوبة مسبقاً أو إعادة استخدام تدفق المفاتيح ممكنة.", "ولّد قيمة عشوائية جديدة لكل عملية باستخدام مولّد أرقام عشوائية آمن تشفيرياً (crypto.randomBytes أو os.urandom أو SecureRandom) وخزّنها مع النص المشفر أو التجزئة."],
    en: ["Hardcoded salt, IV or nonce", "A fixed salt, IV or nonce defeats its purpose: identical inputs produce identical outputs and attacks like precomputed tables or keystream reuse become possible.", "Generate a fresh random value per operation with a CSPRNG (crypto.randomBytes, os.urandom, SecureRandom) and store it next to the ciphertext or hash."],
    zh: ["硬编码的盐、IV 或 nonce", "固定的盐、IV 或 nonce 会使其失去意义：相同输入产生相同输出，预计算表或密钥流重用等攻击随之成为可能。", "每次操作使用密码学安全随机数生成器（crypto.randomBytes、os.urandom、SecureRandom）生成新的随机值，并与密文或哈希一起存储。"],
    ja: ["ハードコードされたソルト／IV／ナンス", "固定のソルト、IV、ナンスは目的を損ないます。同じ入力が同じ出力になり、事前計算テーブルやキーストリームの再利用といった攻撃が可能になります。", "操作ごとに暗号論的乱数生成器（crypto.randomBytes、os.urandom、SecureRandom）で新しい乱数値を生成し、暗号文やハッシュと一緒に保存してください。"],
    fr: ["Sel, IV ou nonce codé en dur", "Un sel, un IV ou un nonce fixe annule son rôle : des entrées identiques donnent des sorties identiques, ce qui rend possibles les tables précalculées ou la réutilisation du flux de clé.", "Générez une nouvelle valeur aléatoire à chaque opération avec un générateur cryptographiquement sûr (crypto.randomBytes, os.urandom, SecureRandom) et stockez-la avec le chiffré ou l'empreinte."],
    de: ["Fest codiertes Salt, IV oder Nonce", "Ein festes Salt, IV oder Nonce verfehlt seinen Zweck: gleiche Eingaben liefern gleiche Ausgaben, und Angriffe mit vorberechneten Tabellen oder Keystream-Wiederverwendung werden möglich.", "Pro Vorgang mit einem kryptografisch sicheren Zufallsgenerator (crypto.randomBytes, os.urandom, SecureRandom) einen neuen Zufallswert erzeugen und zusammen mit Chiffretext oder Hash speichern."]
  },
  'debug-mode': {
    ar: ["وضع التصحيح مفعّل", "يكشف وضع التصحيح تتبعات المكدس ومتغيرات البيئة وأحياناً طرفية تفاعلية، مما يساعد المهاجمين على فهم التطبيق واختراقه.", "عطّل وضع التصحيح في الإنتاج، وتحكم به عبر متغير بيئة قيمته الافتراضية معطّلة، وسجّل الأخطاء على الخادم بدلاً من عرضها."],
    en: ["Debug mode enabled", "Debug mode exposes stack traces, environment variables and sometimes an interactive console, which helps attackers map and compromise the application.", "Disable debug in production, drive it from an environment variable that defaults to off, and log errors server-side instead of showing them."],
    zh: ["调试模式已开启", "调试模式会暴露堆栈跟踪、环境变量，有时还有交互式控制台，帮助攻击者摸清并攻陷应用。", "生产环境中关闭调试，通过默认关闭的环境变量控制，并在服务端记录错误而不是展示给用户。"],
    ja: ["デバッグモードが有効", "デバッグモードはスタックトレースや環境変数、場合によっては対話型コンソールを公開し、攻撃者によるアプリケーションの把握と侵害を助けます。", "本番ではデバッグを無効にし、既定でオフの環境変数で制御してください。エラーは画面に表示せずサーバー側でログに記録します。"],
    fr: ["Mode débogage activé", "Le mode débogage expose les traces d'appels, les variables d'environnement et parfois une console interactive, ce qui aide les attaquants à cartographier et compromettre l'application.", "Désactivez le débogage en production, pilotez-le par une variable d'environnement désactivée par défaut et journalisez les erreurs côté serveur au lieu de les afficher."],
    de: ["Debug-Modus aktiviert", "Der Debug-Modus legt Stacktraces, Umgebungsvariablen und manchmal eine interaktive Konsole offen und hilft Angreifern, die Anwendung auszukundschaften und zu kompromittieren.", "Debug in der Produktion deaktivieren, per Umgebungsvariable steuern, die standardmäßig aus ist, und Fehler serverseitig protokollieren statt anzuzeigen."]
  },
  'tls-disabled': {
    ar: ["التحقق من شهادة TLS معطّل", "تجاوز فحص الشهادات يتيح لمهاجمي الرجل في المنتصف قراءة وتعديل حركة يُفترض أنها مشفرة.", "أبقِ التحقق مفعّلاً. وفي حال وجود جهة إصدار خاصة، مرّر حزمة شهادات الجهة (ca أو مسار verify أو RootCAs) بدلاً من إيقاف الفحص."],
    en: ["TLS certificate verification disabled", "Skipping certificate checks allows man-in-the-middle attackers to read and alter supposedly encrypted traffic.", "Keep verification on. For private CAs, supply the CA bundle (ca / verify path / RootCAs) instead of turning the check off."],
    zh: ["已禁用 TLS 证书验证", "跳过证书检查会让中间人攻击者读取并篡改本应加密的流量。", "保持验证开启。若使用私有 CA，请提供 CA 证书包（ca / verify 路径 / RootCAs），而不是关闭检查。"],
    ja: ["TLS 証明書の検証が無効", "証明書チェックを省略すると、中間者攻撃者が暗号化されているはずの通信を読み取り、改ざんできます。", "検証は有効のままにしてください。プライベート CA の場合は、検証を無効にせず CA バンドル（ca／verify パス／RootCAs）を指定します。"],
    fr: ["Vérification du certificat TLS désactivée", "Ignorer la vérification des certificats permet à un attaquant de type man-in-the-middle de lire et de modifier un trafic censé être chiffré.", "Gardez la vérification active. Pour une AC privée, fournissez le lot de certificats (ca / chemin verify / RootCAs) au lieu de désactiver le contrôle."],
    de: ["TLS-Zertifikatsprüfung deaktiviert", "Ohne Zertifikatsprüfung können Man-in-the-Middle-Angreifer angeblich verschlüsselten Datenverkehr mitlesen und verändern.", "Prüfung aktiviert lassen. Für private CAs das CA-Bundle (ca / verify-Pfad / RootCAs) angeben, statt die Prüfung abzuschalten."]
  },
  'cors-wildcard': {
    ar: ["سياسة CORS متساهلة (*)", "السماح بكل المصادر يتيح لأي موقع قراءة استجابات واجهتك البرمجية داخل متصفح المستخدم، وهو خطر خاصة عند اقترانه ببيانات الاعتماد.", "اسمح فقط بالمصادر المعروفة من قائمة صريحة، ولا تجمع بين الرمز * وبيانات الاعتماد، وتحقق من ترويسة Origin على الخادم."],
    en: ["Permissive CORS policy (*)", "Allowing every origin lets any website read responses from your API in the user's browser, and is dangerous when combined with credentials.", "Allow only known origins from an explicit list, never combine a wildcard with credentials, and validate the Origin header server-side."],
    zh: ["过于宽松的 CORS 策略（*）", "允许所有来源会让任何网站在用户浏览器中读取你的 API 响应，与凭据同时使用时尤其危险。", "仅从显式列表中允许已知来源，切勿将通配符与凭据组合使用，并在服务端校验 Origin 头。"],
    ja: ["許可範囲の広すぎる CORS ポリシー（*）", "すべてのオリジンを許可すると、任意のサイトがユーザーのブラウザ上であなたの API のレスポンスを読めてしまい、認証情報と組み合わさると危険です。", "明示的なリストにある既知のオリジンのみを許可し、ワイルドカードと認証情報を併用せず、サーバー側で Origin ヘッダーを検証してください。"],
    fr: ["Politique CORS trop permissive (*)", "Autoriser toutes les origines permet à n'importe quel site de lire les réponses de votre API dans le navigateur de l'utilisateur, ce qui est dangereux avec des identifiants.", "N'autorisez que des origines connues depuis une liste explicite, ne combinez jamais le joker avec les identifiants et validez l'en-tête Origin côté serveur."],
    de: ["Zu offene CORS-Richtlinie (*)", "Wer alle Origins erlaubt, lässt jede Website Antworten Ihrer API im Browser des Nutzers lesen; in Kombination mit Zugangsdaten ist das gefährlich.", "Nur bekannte Origins aus einer expliziten Liste zulassen, Wildcard nie mit Credentials kombinieren und den Origin-Header serverseitig prüfen."]
  },
  'path-traversal': {
    ar: ["اجتياز المسار في الوصول إلى الملفات", "يمكن توجيه مسار ملف مبني من متغيرات أو مدخلات المستخدم خارج المجلد المقصود باستخدام ../ لقراءة ملفات عشوائية أو الكتابة فوقها.", "احسب المسار النهائي وتحقق من بقائه داخل المجلد الأساسي، أو استخدم اسم الملف فقط، أو اربط المعرّفات بالملفات عبر قائمة سماح."],
    en: ["Path traversal in file access", "A file path built from variables or user input can be steered outside the intended directory with ../ sequences to read or overwrite arbitrary files.", "Resolve the final path and verify it stays inside the base directory, use only the file's base name, or map IDs to files with an allow-list."],
    zh: ["文件访问中的路径遍历", "由变量或用户输入拼出的文件路径可通过 ../ 序列跳出预期目录，读取或覆盖任意文件。", "解析最终路径并确认其仍位于基础目录内，只使用文件的基本名称，或通过白名单把 ID 映射到文件。"],
    ja: ["ファイルアクセスにおけるパストラバーサル", "変数やユーザー入力から組み立てたファイルパスは ../ によって想定外のディレクトリへ誘導され、任意のファイルの読み取りや上書きが行われる恐れがあります。", "最終的なパスを解決してベースディレクトリ内に収まることを確認するか、ファイルのベース名のみを使うか、ホワイトリストで ID とファイルを対応付けてください。"],
    fr: ["Traversée de chemin lors de l'accès aux fichiers", "Un chemin de fichier construit à partir de variables ou d'entrées utilisateur peut être détourné hors du répertoire prévu avec des séquences ../ pour lire ou écraser des fichiers arbitraires.", "Résolvez le chemin final et vérifiez qu'il reste dans le répertoire de base, n'utilisez que le nom de base du fichier ou associez des identifiants à des fichiers via une liste d'autorisation."],
    de: ["Path Traversal beim Dateizugriff", "Ein aus Variablen oder Benutzereingaben gebauter Dateipfad lässt sich mit ../-Sequenzen aus dem vorgesehenen Verzeichnis herauslenken, um beliebige Dateien zu lesen oder zu überschreiben.", "Den endgültigen Pfad auflösen und prüfen, dass er im Basisverzeichnis bleibt, nur den Basisnamen der Datei verwenden oder IDs per Allowlist Dateien zuordnen."]
  },
  'file-inclusion': {
    ar: ["تضمين ملفات ديناميكي", "تضمين ملف أو استيراده باسم قادم من متغير يتيح للمهاجمين تحميل ملفات غير مقصودة أو شيفرة بعيدة (LFI / RFI) وتنفيذها.", "لا تضمّن مسارات مشتقة من المدخلات أبداً. اربط مفاتيح معروفة بملفات ثابتة، وعطّل allow_url_include، وحمّل الوحدات من قائمة سماح صريحة."],
    en: ["Dynamic file inclusion", "Including or requiring a file whose name comes from a variable allows attackers to load unintended files or remote code (LFI / RFI) and execute it.", "Never include paths derived from input. Map known keys to fixed files, disable allow_url_include, and load modules from an explicit allow-list."],
    zh: ["动态文件包含", "包含或加载文件名来自变量的文件，会让攻击者加载非预期文件或远程代码（LFI / RFI）并执行。", "切勿包含由输入派生的路径。把已知键映射到固定文件，禁用 allow_url_include，并从显式白名单加载模块。"],
    ja: ["動的なファイルインクルード", "変数からファイル名を決めて include／require すると、攻撃者が意図しないファイルやリモートコード（LFI／RFI）を読み込ませて実行できます。", "入力から導出したパスは決してインクルードしないでください。既知のキーを固定ファイルに対応付け、allow_url_include を無効にし、明示的なホワイトリストからモジュールを読み込みます。"],
    fr: ["Inclusion dynamique de fichier", "Inclure ou charger un fichier dont le nom vient d'une variable permet à un attaquant de charger des fichiers non prévus ou du code distant (LFI / RFI) et de l'exécuter.", "N'incluez jamais de chemins dérivés d'une entrée. Associez des clés connues à des fichiers fixes, désactivez allow_url_include et chargez les modules depuis une liste d'autorisation explicite."],
    de: ["Dynamisches Einbinden von Dateien", "Das Einbinden einer Datei, deren Name aus einer Variablen stammt, erlaubt Angreifern, unbeabsichtigte Dateien oder Remote-Code (LFI / RFI) zu laden und auszuführen.", "Nie Pfade aus Eingaben einbinden. Bekannte Schlüssel festen Dateien zuordnen, allow_url_include deaktivieren und Module aus einer expliziten Allowlist laden."]
  }
};

/* ---------- fix examples (code, by language family) ---------- */
const envFix = (n) => ({
  js: `const ${n} = process.env.${n};\nif (!${n}) throw new Error('${n} is not set');`,
  py: `import os\n${n.toLowerCase()} = os.environ["${n}"]`,
  php: `$${n.toLowerCase()} = getenv('${n}');`,
  java: `String ${n.toLowerCase()} = System.getenv("${n}");`,
  go: `${n.toLowerCase()} := os.Getenv("${n}")`,
  env: `${n}=   # injected by the secret manager or CI, never committed`
});
const FIXCODE = {
  'aws-key': {
    js: "import { S3Client } from '@aws-sdk/client-s3';\nconst s3 = new S3Client({ region: 'eu-west-1' }); // credentials come from the IAM role",
    py: "import boto3\ns3 = boto3.client('s3')  # credentials come from the IAM role / environment",
    env: 'AWS_ACCESS_KEY_ID=   # injected by the secret manager or CI, never committed',
    java: 'S3Client s3 = S3Client.builder().region(Region.EU_WEST_1).build(); // default credentials chain',
    go: 'cfg, err := config.LoadDefaultConfig(ctx) // default credentials chain',
    php: "$s3 = new S3Client(['region' => 'eu-west-1', 'version' => 'latest']); // IAM role"
  },
  'google-api': envFix('GOOGLE_API_KEY'),
  'stripe-key': envFix('STRIPE_SECRET_KEY'),
  'github-token': envFix('GITHUB_TOKEN'),
  'jwt-secret': envFix('JWT_SECRET'),
  'db-conn': envFix('DATABASE_URL'),
  'generic-secret': envFix('API_SECRET'),
  'high-entropy': envFix('SIGNING_KEY'),
  'private-key': {
    js: "const key = fs.readFileSync(process.env.TLS_KEY_PATH); // file mounted from the secret store",
    py: 'key = open(os.environ["TLS_KEY_PATH"]).read()',
    php: "$key = file_get_contents(getenv('TLS_KEY_PATH'));",
    java: 'byte[] key = Files.readAllBytes(Path.of(System.getenv("TLS_KEY_PATH")));',
    go: 'key, err := os.ReadFile(os.Getenv("TLS_KEY_PATH"))'
  },
  'sql-password': {
    sql: "CREATE USER 'app'@'%' IDENTIFIED BY :db_password;  -- value supplied at deploy time"
  },
  'sqli': {
    js: "db.query('SELECT * FROM users WHERE id = $1', [userId]);",
    py: 'cur.execute("SELECT * FROM users WHERE id = %s", (user_id,))',
    php: "$st = $pdo->prepare('SELECT * FROM users WHERE id = ?');\n$st->execute([$id]);",
    java: 'PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE id = ?");\nps.setInt(1, id);',
    go: 'row := db.QueryRow("SELECT * FROM users WHERE id = $1", id)',
    sql: 'EXEC sp_executesql N\'SELECT * FROM users WHERE id = @id\', N\'@id int\', @id = @userId;'
  },
  'cmd-exec': {
    js: "const { execFile } = require('child_process');\nexecFile('convert', [inputPath, outputPath], cb);",
    py: 'subprocess.run(["convert", input_path, output_path], check=True)',
    php: "$cmd = 'convert ' . escapeshellarg($in) . ' ' . escapeshellarg($out);",
    java: 'new ProcessBuilder("convert", in, out).start();',
    go: 'exec.Command("convert", in, out).Run()'
  },
  'code-eval': {
    js: 'const data = JSON.parse(input);',
    py: 'import ast\nvalue = ast.literal_eval(text)',
    php: '$data = json_decode($input, true);',
    java: 'JsonNode node = new ObjectMapper().readTree(input);'
  },
  'nosql': {
    js: "const email = String(req.body.email);\nconst user = await User.findOne({ email });\n// app.use(mongoSanitize()) strips $-prefixed keys"
  },
  'xss-react': {
    js: "import DOMPurify from 'dompurify';\n<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />\n// or simply: <div>{text}</div>"
  },
  'xss-innerhtml': {
    js: 'el.textContent = userInput;\n// when HTML is required: el.innerHTML = DOMPurify.sanitize(userInput);'
  },
  'xss-docwrite': {
    js: "const p = document.createElement('p');\np.textContent = value;\ndocument.body.appendChild(p);"
  },
  'xss-unescaped': {
    js: 'res.send(escapeHtml(req.query.name));',
    php: "echo htmlspecialchars($_GET['q'], ENT_QUOTES, 'UTF-8');",
    py: '{{ value }}  {# autoescape on, no |safe #}',
    java: 'out.println(Encode.forHtml(request.getParameter("q")));',
    go: '// use html/template and pass a plain string, not template.HTML'
  },
  'weak-md5': {
    js: "crypto.createHash('sha256').update(data).digest('hex');\n// passwords: await bcrypt.hash(password, 12)",
    py: 'hashlib.sha256(data).hexdigest()\n# passwords: argon2 / bcrypt',
    php: 'password_hash($password, PASSWORD_ARGON2ID);',
    java: 'MessageDigest.getInstance("SHA-256");',
    go: 'sum := sha256.Sum256(data)',
    sql: "-- hash passwords in the application with Argon2id / bcrypt, store the result"
  },
  'weak-sha1': {
    js: "crypto.createHash('sha256').update(data).digest('hex');",
    py: 'hashlib.sha256(data).hexdigest()',
    php: "hash('sha256', $data);",
    java: 'MessageDigest.getInstance("SHA-256");',
    go: 'sum := sha256.Sum256(data)'
  },
  'hardcoded-iv': {
    js: 'const iv = crypto.randomBytes(16);\nconst salt = crypto.randomBytes(16);',
    py: 'iv = os.urandom(16)\nsalt = os.urandom(16)',
    php: '$iv = random_bytes(16);',
    java: 'byte[] iv = new byte[16];\nnew SecureRandom().nextBytes(iv);',
    go: 'iv := make([]byte, 16)\nio.ReadFull(rand.Reader, iv)'
  },
  'debug-mode': {
    js: "const debug = process.env.NODE_ENV !== 'production' && process.env.DEBUG === '1';",
    py: 'DEBUG = os.environ.get("DJANGO_DEBUG") == "1"  # off by default',
    php: "ini_set('display_errors', '0');",
    env: 'DEBUG=false',
    go: 'gin.SetMode(gin.ReleaseMode)'
  },
  'tls-disabled': {
    js: "https.request({ host, ca: fs.readFileSync('corp-ca.pem') }); // rejectUnauthorized stays true",
    py: 'requests.get(url, verify="/path/to/ca.pem")',
    php: 'curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);',
    go: '&tls.Config{ RootCAs: pool }',
    java: 'SSLContext ctx = SSLContext.getInstance("TLS"); // load a trust store with the CA'
  },
  'cors-wildcard': {
    js: "app.use(cors({ origin: ['https://app.example.com'] }));",
    py: 'CORS_ALLOWED_ORIGINS = ["https://app.example.com"]',
    php: "header('Access-Control-Allow-Origin: https://app.example.com');",
    go: 'AllowedOrigins: []string{"https://app.example.com"}',
    java: 'registry.addMapping("/api/**").allowedOrigins("https://app.example.com");'
  },
  'path-traversal': {
    js: "const safe = path.basename(req.params.name);\nconst full = path.resolve(BASE, safe);\nif (!full.startsWith(BASE + path.sep)) throw new Error('Forbidden');",
    py: 'base = os.path.realpath(BASE)\nfull = os.path.realpath(os.path.join(base, name))\nif not full.startswith(base + os.sep):\n    abort(403)',
    php: "$full = realpath($base . '/' . basename($name));\nif ($full === false || strpos($full, $base) !== 0) { http_response_code(403); exit; }",
    java: 'Path p = base.resolve(name).normalize();\nif (!p.startsWith(base)) throw new SecurityException();',
    go: 'clean := filepath.Join(base, filepath.Base(name))'
  },
  'file-inclusion': {
    php: "$pages = ['home' => 'home.php', 'about' => 'about.php'];\nif (isset($pages[$p])) include __DIR__ . '/' . $pages[$p];",
    js: "const plugins = { csv: require('./csv'), json: require('./json') };\nconst mod = plugins[name];",
    py: 'HANDLERS = {"csv": csv_handler}\nhandler = HANDLERS[name]'
  }
};

const fixFamily = (e) =>
  ['js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'vue', 'html', 'htm'].includes(e) ? 'js'
    : e === 'py' ? 'py' : ['php', 'phtml', 'inc'].includes(e) ? 'php'
      : e === 'java' ? 'java' : e === 'go' ? 'go' : e === 'sql' ? 'sql' : e === 'env' ? 'env' : 'js';

function ruleText(id, lang) {
  const r = RT[id] || {};
  const a = r[lang] || r.en || [id, '', ''];
  return { title: a[0], desc: a[1], fix: a[2] || (r.fixGroup && FIXG[r.fixGroup] && (FIXG[r.fixGroup][lang] || FIXG[r.fixGroup].en)) || '' };
}
function fixExample(id, ext) {
  const m = FIXCODE[id] || {};
  const fam = fixFamily(ext);
  return m[fam] || m.js || m.php || m.py || Object.values(m)[0] || '';
}
if (typeof module !== 'undefined') module.exports = { RT, FIXG, FIXCODE, ruleText, fixExample, fixFamily };
