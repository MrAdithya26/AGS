<?php
/**
 * Content for every AGS page. Business details come from [ags_info] (Settings → AGS Site Kit),
 * so you fill them once. Edit pages later in wp-admin → Pages as normal.
 *
 * Legal pages are written for Indian law (DPDP Act 2023 + DPDP Rules 2025, Consumer Protection
 * (E-Commerce) Rules 2020, IT Act 2000, Copyright Act 1957). Have them checked by a lawyer when
 * the business grows; they are a strong starting point, not legal advice.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Pages {

	public static function faqs() {
		return array(
			array( 'Is AGS a government office?', 'No. AGS (Adithya Group of Services) is an independent private service centre. We help you apply, book and pay on official portals. Government fees go to the government; our service charge is shown separately.' ),
			array( 'How much do you charge?', 'Each service has a small service charge. We tell you the full amount – government or portal fee plus our charge – before we start. No hidden charges.' ),
			array( 'Can you guarantee TTD darshan, a confirmed ticket or approval?', 'No one can. Slots, tickets and approvals are decided only by TTD, IRCTC or the department concerned. We apply quickly and correctly and keep you informed.' ),
			array( 'How do I track my request?', 'Use the Track page with your reference number and phone number, or log in to My Requests. We also send updates on WhatsApp.' ),
			array( 'Are my documents safe?', 'We use your documents only for your request, keep them in a protected account and delete copies within 30 days after the work is complete. We never sell your data.' ),
			array( 'Which areas do you serve?', 'Srikakulam district, Andhra Pradesh. Many online services can be done for customers anywhere in Andhra Pradesh and Telangana over WhatsApp.' ),
		);
	}

	/** slug => [ title, content, excerpt ] */
	public static function all() {
		$updated = '<p class="ags-updated">Last updated: [ags_info key="policy_date"]</p>';
		$owner   = '[ags_info key="owner_name" fallback="the proprietor of AGS"]';
		$contact = '<ul><li>Email: [ags_info key="grievance_email" fallback="see Contact page"]</li><li>Phone / WhatsApp: [ags_info key="grievance_phone" fallback="see Contact page"]</li><li>Grievance Officer: [ags_info key="grievance_name" fallback="the proprietor"]</li></ul>';

		$faq_html = '';
		foreach ( self::faqs() as $qa ) {
			$faq_html .= '<details><summary>' . esc_html( $qa[0] ) . '</summary><p>' . esc_html( $qa[1] ) . '</p></details>';
		}

		$home = '<!-- wp:html -->
<section class="ags-hero"><div class="ags-wrap">
[ags_board]
<div class="ags-hero__card">
<div>
<span class="ags-eyebrow">Srikakulam · శ్రీకాకుళం</span>
<h1>Online services, made easy<span class="te" lang="te">ఆన్‌లైన్ సేవలు ఇక సులభం</span></h1>
<p class="ags-lead">TTD darshan, train &amp; bus tickets, Aadhaar, PAN, certificates, scheme applications and bill payments – done for you by trained staff. Book in 1 minute, track with your reference number.</p>
<p class="te" lang="te">టీటీడీ దర్శనం, రైలు &amp; బస్సు టికెట్లు, ఆధార్, పాన్, సర్టిఫికెట్లు, పథకాల దరఖాస్తులు, బిల్లు చెల్లింపులు – మా సిబ్బంది మీ కోసం చేస్తారు.</p>
<div class="ags-cta"><a class="ags-btn ags-btn--primary" href="/request/">Request a service<small lang="te">సేవ కోరండి</small></a><a class="ags-btn ags-btn--ghost" href="/track/">Track request<small lang="te">ట్రాక్ చేయండి</small></a></div>
</div>
<ul class="ags-hero__points">
<li><span>💬</span><span><b>Fee told before we start</b><span class="te" lang="te">పని ముందే ఫీజు చెబుతాం</span></span></li>
<li><span>🧾</span><span><b>Receipt for every payment</b><span class="te" lang="te">ప్రతి చెల్లింపుకు రసీదు</span></span></li>
<li><span>🔒</span><span><b>Your documents stay private</b><span class="te" lang="te">మీ పత్రాలు సురక్షితం</span></span></li>
<li><span>🗣️</span><span><b>Telugu, English &amp; Hindi help</b><span class="te" lang="te">తెలుగులో సహాయం</span></span></li>
</ul>
</div></div></section>

<section class="ags-section"><div class="ags-wrap">
<span class="ags-eyebrow">Our services · మా సేవలు</span>
<h2>Choose what you need</h2>
<p class="ags-lead">Tap a service to send your request. We call or WhatsApp you to confirm.</p>
[ags_departments]
</div></section>

<section class="ags-section ags-section--white"><div class="ags-wrap">
<span class="ags-eyebrow">How it works · ఎలా పనిచేస్తుంది</span>
<h2>Done in 4 simple steps</h2>
<ol class="ags-steps">
<li><b>Choose a service</b><span class="te" lang="te">సేవను ఎంచుకోండి</span></li>
<li><b>Share your details</b>Name, phone and what you need.<span class="te" lang="te">వివరాలు ఇవ్వండి</span></li>
<li><b>We confirm the fee</b>Before any work starts.<span class="te" lang="te">పని ముందు ఫీజు చెబుతాం</span></li>
<li><b>Done &amp; tracked</b>Reference number on WhatsApp.<span class="te" lang="te">పని పూర్తి, ట్రాక్ చేయండి</span></li>
</ol>
<div class="ags-trust">
<div><b>Clear fees</b>Government/portal fee and AGS service charge shown separately.<span class="te" lang="te">ప్రభుత్వ ఫీజు, మా ఛార్జీ వేర్వేరుగా</span></div>
<div><b>Local team</b>Srikakulam staff who know the portals and the process.<span class="te" lang="te">స్థానిక బృందం</span></div>
<div><b>Privacy first</b>Documents used only for your work, deleted after 30 days.<span class="te" lang="te">మీ పత్రాలు మీ పనికే</span></div>
</div>
</div></section>

<section class="ags-section"><div class="ags-wrap">
<div class="ags-band"><div><h2 style="margin:0">Own a shop or internet centre?</h2><p style="margin:4px 0 0">Become an AGS partner and earn on every completed service. <span lang="te">AGS భాగస్వామిగా చేరండి.</span></p></div><a class="ags-btn ags-btn--primary" href="/join/">Become a partner</a></div>
</div></section>

<section class="ags-section ags-section--white"><div class="ags-wrap ags-faq">
<span class="ags-eyebrow">Questions · ప్రశ్నలు</span>
<h2>Frequently asked questions</h2>
' . $faq_html . '
</div></section>
<!-- /wp:html -->';

		return array(
			'home'          => array( 'Home', $home, 'Online services made easy in Srikakulam – TTD, travel tickets, Aadhaar, PAN, certificates, schemes and bill payments.' ),
			'services'      => array( 'Services', '<p class="ags-lead">All the online services AGS can do for you. Tap one to request it. <span lang="te">మేము చేసే అన్ని ఆన్‌లైన్ సేవలు.</span></p>[ags_disclaimer][ags_departments]<p>Don\'t see your service? <a href="/request/?service=other">Ask us</a> – if it can be done online, we can usually help.</p>', 'TTD and temple bookings, train, bus and flight tickets, Aadhaar, PAN, passport, certificates, schemes, PF, tax, insurance, banking and bill payments.' ),
			'request'       => array( 'Request a Service', '<p class="ags-lead">Fill this in 1 minute. We call or WhatsApp you to confirm the fee before we start. <span lang="te">1 నిమిషంలో నింపండి – ఫీజు ముందే చెబుతాం.</span></p>[ags_request_form]', 'Send a service request to AGS – we confirm the fee before we start.' ),
			'track'         => array( 'Track Your Request', '<p>Enter your reference number and phone number. <span lang="te">రిఫరెన్స్ నంబర్, ఫోన్ నంబర్ ఇవ్వండి.</span></p>[ags_track_request]', 'Track your AGS request.' ),
			'my-requests'   => array( 'My Requests', '[ags_customer_dashboard]', 'Your AGS requests.' ),
			'my-account'    => array( 'My Account', '[ags_account]', 'Log in to AGS with Google or email.' ),
			'join'          => array( 'Become a Partner', '<h2>Earn with AGS</h2><p class="ags-lead">Shops, internet centres and local agents in Srikakulam district can send customers to AGS. We do the work; you earn a commission on every completed service.</p><p lang="te">మీరు కస్టమర్‌ను పంపండి, పని మేము చేస్తాం, ప్రతి పూర్తయిన సేవకు మీకు కమిషన్.</p><ol class="ags-steps"><li><b>Sign up below</b></li><li><b>We call &amp; verify you</b></li><li><b>Get your partner dashboard</b></li><li><b>Share your link, earn</b></li></ol><p>Please read the <a href="/partner-terms/">Partner Terms</a> first.</p>[ags_provider_signup]', 'Become an AGS partner and earn commission on completed services.' ),
			'partner'       => array( 'Partner Dashboard', '[ags_provider_dashboard]', 'AGS partner dashboard.' ),
			'how-it-works'  => array( 'How it Works', '<ol class="ags-steps"><li><b>Choose a service</b><span class="te" lang="te">సేవను ఎంచుకోండి</span></li><li><b>Share your details</b><span class="te" lang="te">వివరాలు ఇవ్వండి</span></li><li><b>We confirm the total fee before starting</b><span class="te" lang="te">పని ముందే మొత్తం ఫీజు చెబుతాం</span></li><li><b>We do the work and share proof</b> (application number, ticket, receipt)<span class="te" lang="te">పని చేసి రుజువు పంపుతాం</span></li></ol><h2>About fees</h2><p>You pay two separate things: (1) the <strong>official fee</strong> of the government department or portal, if any, which goes to them, and (2) the <strong>AGS service charge</strong> for our time and work. Both are on your receipt.</p><p lang="te">మీరు రెండు వేర్వేరు చెల్లింపులు చేస్తారు: (1) ప్రభుత్వ/పోర్టల్ ఫీజు (ఉంటే), (2) AGS సేవా ఛార్జీ. రెండూ రసీదులో ఉంటాయి.</p><h2>Questions</h2><div class="ags-faq">' . $faq_html . '</div>[ags_disclaimer]', 'How AGS works: choose, share details, confirm fee, done and tracked.' ),
			'about'         => array( 'About AGS', '<p class="ags-lead">AGS – Adithya Group of Services is a private online service centre in Srikakulam district, part of ABD Innovations.</p><p>Many people lose time and money going between offices and websites for darshan bookings, tickets, certificates and scheme applications. Our trained staff do this work for you – correctly, quickly and with clear fees – in Telugu, English or Hindi.</p><p lang="te">దర్శనం బుకింగ్‌లు, టికెట్లు, సర్టిఫికెట్లు, పథకాల దరఖాస్తుల కోసం ఆఫీసుల చుట్టూ తిరగాల్సిన అవసరం లేదు. మా సిబ్బంది మీ పనిని సరిగ్గా, త్వరగా, స్పష్టమైన ఫీజుతో చేస్తారు.</p><h2>Our promises</h2><ul><li>Fee told before we start · పని ముందే ఫీజు</li><li>Receipt for every payment · ప్రతి చెల్లింపుకు రసీదు</li><li>Your data used only for your work · మీ డేటా మీ పనికే</li><li>Honest advice – if a service is free on an official portal, we tell you · నిజాయితీ సలహా</li></ul><p>Proprietor: ' . $owner . ' · Udyam: [ags_info key="udyam" fallback="registration in progress"]</p>[ags_disclaimer]', 'About AGS – Adithya Group of Services, Srikakulam.' ),
			'contact'       => array( 'Contact', '<div class="ags-card"><ul style="list-style:none;padding:0;display:grid;gap:8px;font-size:1.05rem"><li>💬 WhatsApp: [ags_info key="whatsapp" fallback="coming soon"]</li><li>📞 Phone: [ags_info key="phone" fallback="coming soon"]</li><li>✉️ Email: [ags_info key="email" fallback="coming soon"]</li><li>🕘 Hours: [ags_info key="hours"]</li><li>📍 Area: [ags_info key="area"]</li></ul></div><p>For complaints, see <a href="/grievance/">Grievance Redressal</a>. <span lang="te">ఫిర్యాదుల కోసం గ్రీవెన్స్ పేజీ చూడండి.</span></p>[ags_disclaimer]', 'Contact AGS – WhatsApp, phone, email and service hours.' ),

			'privacy'       => array( 'Privacy Policy', '<div class="ags-legal">' . $updated . '
<div class="ags-te-summary" lang="te"><strong>సంక్షిప్తంగా:</strong> మీ పని చేయడానికి అవసరమైన వివరాలు మాత్రమే తీసుకుంటాం. మీ పత్రాలను పని పూర్తయిన 30 రోజుల్లో తొలగిస్తాం. మీ డేటాను ఎవరికీ అమ్మము. మీ డేటా చూడటానికి, సరిచేయడానికి లేదా తొలగించమని అడగడానికి మమ్మల్ని సంప్రదించండి.</div>
<p>This policy explains how AGS – Adithya Group of Services ("AGS", "we"), run by ' . $owner . ', collects and uses your personal data when you use agsservices.in, our WhatsApp number, our staff app or our counter. We follow the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025, and the Information Technology Act, 2000.</p>
<h2>1. What we collect</h2>
<table><tr><th>Data</th><th>Why</th></tr>
<tr><td>Name, phone, email, town/mandal</td><td>To contact you and do your request</td></tr>
<tr><td>Details and documents needed for the specific service (e.g. ID proof, certificates, travel details, devotee details)</td><td>Only to fill and submit your application or booking</td></tr>
<tr><td>Payment records (amount, mode, receipt number)</td><td>Receipts, accounts and tax law</td></tr>
<tr><td>Google sign-in: your name and verified email from Google</td><td>To create and secure your account (we never see your Google password)</td></tr>
<tr><td>Technical data (IP address, browser, security logs)</td><td>To keep the website safe and stop spam</td></tr></table>
<p>We do not ask for data that a service does not need. Where possible we use masked Aadhaar. We never ask for your ATM PIN, UPI PIN, OTP for unrelated purposes, or bank passwords.</p>
<h2>2. Consent</h2><p>By submitting a request you consent to us using your data for that request. You can withdraw consent at any time by contacting us; work already submitted to a portal cannot be undone, and we will stop any further processing.</p>
<h2>3. Who we share it with</h2><p>Only with: (a) the official portal or organisation needed for your request (e.g. a government department, TTD, IRCTC, a bus operator); (b) our service providers who host our website, email and records (for example our web host and Google), under confidentiality; (c) an AGS partner only if you came through that partner, and only the status of your request; (d) authorities when the law requires. <strong>We never sell your data or use it for third-party advertising.</strong></p>
<h2>4. How long we keep it</h2><p>Document copies: deleted within 30 days after the work is complete. Request and payment records: kept as long as tax and accounting laws require, then deleted. Accounts: until you ask us to delete them.</p>
<h2>5. Security</h2><p>HTTPS encryption, restricted staff access with individual logins, two-step login for administrators, daily backups and firewall protection. If a personal data breach happens, we will inform affected people and the Data Protection Board of India as the law requires.</p>
<h2>6. Your rights</h2><p>You can ask to: see a summary of your data, correct or update it, delete it, withdraw consent, and nominate a person to act for you. Contact our Grievance Officer below. We will respond within 7 working days. If you are not satisfied, you may complain to the Data Protection Board of India.</p>
<h2>7. Children</h2><p>Requests for anyone under 18 must be made by a parent or legal guardian, who gives consent for the child.</p>
<h2>8. Cookies</h2><p>See our <a href="/cookies/">Cookie Policy</a>. We use only essential cookies.</p>
<h2>9. Contact – Grievance Officer</h2>' . $contact . '
<p>We may update this policy; the date above shows the latest version.</p></div>', 'How AGS collects, uses and protects your personal data under the DPDP Act 2023.' ),

			'terms'         => array( 'Terms of Service', '<div class="ags-legal">' . $updated . '
<div class="ags-te-summary" lang="te"><strong>సంక్షిప్తంగా:</strong> AGS ఒక ప్రైవేట్ సేవా కేంద్రం, ప్రభుత్వ కార్యాలయం కాదు. మీరు ఇచ్చే సమాచారం నిజమైనదిగా ఉండాలి. ఆమోదం/టికెట్/దర్శనం సంబంధిత సంస్థ నిర్ణయిస్తుంది. పని మొదలుపెట్టే ముందు ఫీజు చెబుతాం.</div>
<p>These terms apply when you use agsservices.in or any AGS service. The service is provided by ' . $owner . ' trading as AGS – Adithya Group of Services, Srikakulam, Andhra Pradesh (Udyam: [ags_info key="udyam" fallback="in progress"]).</p>
<h2>1. What AGS is</h2><p>AGS is an <strong>independent private service centre</strong>. We help you use official websites and portals – filling forms, booking, paying and downloading. We are <strong>not</strong> a government office, government service, or an authorised agent of any government department, TTD, IRCTC, UIDAI, transport corporation or other organisation, unless we clearly say so for a specific service.</p>
<h2>2. No guarantee of outcome</h2><p>Approvals, certificates, benefits, darshan slots, ticket confirmation and processing times are decided only by the department or organisation concerned. We do our work carefully, but we cannot guarantee their decision or timing.</p>
<h2>3. Fees</h2><p>Before starting we tell you (a) any official/portal fee, paid to that body, and (b) the AGS service charge. You pay only after you agree. Every payment gets a receipt. We never ask you to pay a bribe or "speed money", and we do not accept such requests.</p>
<h2>4. Your responsibilities</h2><ul><li>Give true, complete information and genuine documents. You are responsible for what you submit.</li><li>Check the details we show you before submission; tell us immediately about any mistake.</li><li>Do not use AGS for anything illegal, fraudulent, or on behalf of someone without their consent.</li></ul>
<h2>5. Our responsibilities</h2><p>We will use reasonable care and skill, keep your data private, and keep you informed. If a mistake is ours, we will correct it at no extra service charge where the portal allows.</p>
<h2>6. Limitation of liability</h2><p>To the extent the law allows, our total liability for any request is limited to the AGS service charge you paid for it. We are not responsible for portal failures, rule changes, or losses caused by wrong information you gave. Nothing here limits your rights under the Consumer Protection Act, 2019.</p>
<h2>7. Accounts</h2><p>You may sign in with Google or with your email. Keep your login safe. We may suspend accounts used for abuse or fraud.</p>
<h2>8. Partners</h2><p>Partners are independent businesses bound by our <a href="/partner-terms/">Partner Terms</a>. A partner cannot change our fees or make promises on our behalf.</p>
<h2>9. Website content</h2><p>See our <a href="/copyright/">Copyright &amp; Trademark Notice</a> and <a href="/disclaimer/">Disclaimer</a>.</p>
<h2>10. Complaints, law and courts</h2><p>Please contact our <a href="/grievance/">Grievance Officer</a> first. These terms are governed by the laws of India; courts at Srikakulam, Andhra Pradesh have jurisdiction, without affecting your right to approach a consumer commission.</p></div>', 'Terms of service for AGS – Adithya Group of Services.' ),

			'refund'        => array( 'Refund & Cancellation Policy', '<div class="ags-legal">' . $updated . '
<div class="ags-te-summary" lang="te"><strong>సంక్షిప్తంగా:</strong> మేము పని మొదలుపెట్టలేకపోతే మా సేవా ఛార్జీ పూర్తిగా తిరిగి ఇస్తాం. పోర్టల్‌లో సమర్పించిన తర్వాత సేవా ఛార్జీ తిరిగి ఇవ్వబడదు. ప్రభుత్వ/పోర్టల్ ఫీజులు ఆ సంస్థ నియమాల ప్రకారం. రీఫండ్ 7 పని దినాల్లో.</div>
<table><tr><th>Situation</th><th>AGS service charge</th><th>Official / portal fee</th></tr>
<tr><td>You cancel before we start</td><td>Full refund</td><td>Not yet paid – nothing to refund</td></tr>
<tr><td>We cannot do the work (portal closed, not eligible, slots not available)</td><td>Full refund</td><td>Refunded if the portal refunds it</td></tr>
<tr><td>Work already submitted / booked on the portal</td><td>No refund (the work is done)</td><td>As per that portal\'s rules (e.g. IRCTC cancellation charges, TTD booking rules)</td></tr>
<tr><td>Mistake made by AGS</td><td>We correct it free, or refund the service charge</td><td>We pay any correction fee caused by our mistake</td></tr></table>
<h2>How to ask for a refund</h2><p>Message us on WhatsApp or email with your reference number. We reply within 2 working days. Approved refunds are paid within <strong>7 working days</strong> to the same payment mode (cash refunds at our counter). Refunds of portal fees depend on that portal\'s own timelines.</p>
<h2>Ticket cancellations</h2><p>Train, bus, flight, darshan and hotel cancellations follow the rules of the operator or organisation. We can cancel for you; the cancellation charge they deduct is not refundable by AGS.</p></div>', 'AGS refund and cancellation rules for service charges and portal fees.' ),

			'disclaimer'    => array( 'Disclaimer', '<div class="ags-legal">' . $updated . '[ags_disclaimer]
<h2>Information on this website</h2><p>Service descriptions, document lists and processes on this site are for general guidance and may change when departments change their rules. Always check the official portal or notification; we will confirm current requirements when you request a service.</p>
<h2>No official endorsement</h2><p>Names such as TTD, IRCTC, UIDAI/Aadhaar, Income Tax/PAN, Passport Seva, APSRTC/TGSRTC, EPFO and government scheme names are used only to describe the services we help with. Their use does not mean these organisations approve, sponsor or are connected with AGS.</p>
<h2>Free official options</h2><p>Many services can also be done by you directly on the official portal or at a government service centre, sometimes free of charge. You choose to use AGS for convenience and help.</p>
<h2>External links</h2><p>Links to other websites are for convenience. We are not responsible for their content or availability.</p></div>', 'AGS is an independent private service centre, not a government office.' ),

			'copyright'     => array( 'Copyright & Trademark Notice', '<div class="ags-legal">' . $updated . '
<p>© AGS – Adithya Group of Services. All rights reserved. The text, design, departure-board design, logo, graphics and code of agsservices.in are protected by the Copyright Act, 1957. You may share links to our pages. You may not copy, republish or sell our content or design without written permission.</p>
<h2>Trademarks of others</h2><p>All third-party names, logos and trademarks (for example TTD, IRCTC, UIDAI, APSRTC, Google) belong to their respective owners. We do not display government emblems or official logos, and we use names only to describe services.</p>
<h2>Fonts and software</h2><p>This website uses open-source software (WordPress, GeneratePress) under the GPL licence and the fonts Inter and Noto Sans Telugu under the SIL Open Font License.</p>
<h2>Report a problem</h2><p>If you believe something on this site infringes your rights, write to the Grievance Officer with the page link and details. We will review it and remove infringing material promptly.</p>' . $contact . '</div>', 'Copyright and trademark notice for agsservices.in.' ),

			'cookies'       => array( 'Cookie Policy', '<div class="ags-legal">' . $updated . '
<p>We use only <strong>essential cookies</strong> needed for the website to work and stay secure. We do not use advertising or tracking cookies. <span lang="te">వెబ్‌సైట్ పనిచేయడానికి అవసరమైన కుకీలు మాత్రమే వాడతాం.</span></p>
<table><tr><th>Cookie</th><th>Purpose</th><th>Duration</th></tr>
<tr><td>wordpress_logged_in_*, wordpress_sec_*</td><td>Keep you logged in</td><td>Session or up to 14 days if you tick "Remember me"</td></tr>
<tr><td>wordpress_test_cookie</td><td>Checks your browser accepts cookies at login</td><td>Session</td></tr>
<tr><td>ags_g_state</td><td>Protects Google sign-in from forgery</td><td>10 minutes</td></tr>
<tr><td>Security / firewall cookies (e.g. wfwaf-*)</td><td>Block attacks and spam</td><td>Up to 1 year</td></tr></table>
<p>If we add analytics in future, we will update this page and ask for your consent where required. You can delete cookies in your browser settings; you will then need to log in again.</p></div>', 'AGS uses only essential cookies.' ),

			'partner-terms' => array( 'Partner Terms', '<div class="ags-legal">' . $updated . '
<div class="ags-te-summary" lang="te"><strong>సంక్షిప్తంగా:</strong> భాగస్వాములు స్వతంత్ర వ్యాపారులు, AGS ఉద్యోగులు కాదు. కస్టమర్ నుండి అదనపు డబ్బు తీసుకోకూడదు. ప్రభుత్వ ఫలితాలు వాగ్దానం చేయకూడదు. కస్టమర్ డేటాను రహస్యంగా ఉంచాలి.</div>
<h2>1. Relationship</h2><p>Partners are independent shops, centres or individuals who refer customers to AGS. A partner is not an employee, agent or franchisee of AGS and cannot sign or promise anything on behalf of AGS.</p>
<h2>2. Verification</h2><p>We verify every partner by phone and ID before approval. ID copies are kept privately and only for verification.</p>
<h2>3. Commission</h2><p>Partners earn the commission shown in their dashboard on each <strong>completed and paid</strong> request they referred. Commission is settled on the agreed day (weekly unless agreed otherwise) by UPI or bank transfer, with a statement. Cancelled, refunded or fraudulent requests earn no commission.</p>
<h2>4. Rules</h2><ul><li>Charge customers only the fee AGS confirms – no extra money.</li><li>Never promise approvals, confirmed tickets or darshan slots.</li><li>Never use government logos, uniforms or words like "official" or "government centre".</li><li>Collect customer data only with their consent and share it only with AGS; delete copies after handing over.</li><li>Be respectful and honest with every customer.</li></ul>
<h2>5. Ending the partnership</h2><p>Either side may end it with 7 days\' notice. AGS may suspend a partner immediately for complaints, fraud or breaking these rules. Earned and undisputed commission is still paid.</p>
<h2>6. Law</h2><p>Laws of India; courts at Srikakulam, Andhra Pradesh.</p></div>', 'Terms for AGS partners: verification, commission, conduct.' ),

			'grievance'     => array( 'Grievance Redressal', '<div class="ags-legal">' . $updated . '
<p>We want to fix every problem quickly. <span lang="te">మీ ఫిర్యాదును త్వరగా పరిష్కరిస్తాం.</span></p>
<h2>Grievance Officer</h2>' . $contact . '
<h2>How it works</h2><ol><li>Send your complaint with your reference number (WhatsApp, email or at our counter).</li><li>We <strong>acknowledge within 48 hours</strong>.</li><li>We <strong>resolve within 1 month</strong> at the latest – most issues within 7 working days.</li><li>If you are not satisfied, you may approach the consumer commission (National Consumer Helpline: 1915) or, for personal-data issues, the Data Protection Board of India.</li></ol>
<p>We do not charge for complaints. For complaints about a government decision, please contact that department – we can help you file it.</p></div>', 'AGS grievance officer and complaint process.' ),
		);
	}

	/** Pages kept out of menus and search. */
	public static function private_slugs() {
		return AGS_Kit_SEO::private_slugs();
	}
}
