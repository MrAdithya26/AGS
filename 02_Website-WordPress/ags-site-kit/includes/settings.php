<?php
/**
 * Business details (Settings → AGS Site Kit) and the [ags_info] / [ags_disclaimer] shortcodes.
 *
 * Secrets (Google client secret, CRM key) are NOT stored here – they go in wp-config.php.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

/**
 * Get one business detail. Example: ags_kit_info( 'whatsapp' ).
 */
function ags_kit_info( $key ) {
	$s = wp_parse_args( (array) get_option( 'ags_kit_settings', array() ), AGS_Kit_Settings::defaults() );
	return isset( $s[ $key ] ) ? (string) $s[ $key ] : '';
}

class AGS_Kit_Settings {

	public static function fields() {
		return array(
			'business_name'   => array( 'Business name (as shown on the site)', 'AGS – Adithya Group of Services' ),
			'owner_name'      => array( 'Owner / proprietor name (legal name on Udyam)', '' ),
			'udyam'           => array( 'Udyam registration number (optional until you have it)', '' ),
			'gstin'           => array( 'GSTIN (only if registered)', '' ),
			'phone'           => array( 'Phone (shown on site)', '' ),
			'whatsapp'        => array( 'WhatsApp number with country code, digits only (e.g. 919876543210)', '' ),
			'email'           => array( 'Public email', '' ),
			'hours'           => array( 'Service hours', 'Mon–Sat, 9 AM – 8 PM' ),
			'area'            => array( 'Area served', 'Srikakulam district, Andhra Pradesh' ),
			'city'            => array( 'City / town for Google (no house address)', 'Srikakulam' ),
			'pincode'         => array( 'PIN code (optional)', '' ),
			'grievance_name'  => array( 'Grievance officer name', '' ),
			'grievance_email' => array( 'Grievance officer email', '' ),
			'grievance_phone' => array( 'Grievance officer phone', '' ),
			'staff_url'       => array( 'Staff app address', 'https://staff.agsservices.in' ),
			'policy_date'     => array( 'Policies "last updated" date', '2 December 2026' ),
			'schema'          => array( 'Add business schema for Google (1 = yes, 0 = no)', '1' ),
		);
	}

	public static function defaults() {
		return array_map( fn( $f ) => $f[1], self::fields() );
	}

	public static function init() {
		add_action( 'admin_menu', array( __CLASS__, 'menu' ) );
		add_action( 'admin_init', array( __CLASS__, 'register' ) );
		add_action(
			'init',
			function () {
				add_shortcode( 'ags_info', array( __CLASS__, 'info_shortcode' ) );
				add_shortcode( 'ags_disclaimer', array( __CLASS__, 'disclaimer_shortcode' ) );
			}
		);
	}

	public static function menu() {
		add_options_page( 'AGS Site Kit', 'AGS Site Kit', 'manage_options', 'ags-site-kit', array( __CLASS__, 'page' ) );
	}

	public static function register() {
		register_setting(
			'ags_kit',
			'ags_kit_settings',
			array(
				'type'              => 'array',
				'sanitize_callback' => array( __CLASS__, 'sanitize' ),
				'default'           => self::defaults(),
			)
		);
	}

	public static function sanitize( $input ) {
		$out = array();
		foreach ( self::fields() as $key => $f ) {
			$v = isset( $input[ $key ] ) ? wp_unslash( $input[ $key ] ) : '';
			switch ( $key ) {
				case 'email':
				case 'grievance_email':
					$out[ $key ] = sanitize_email( $v );
					break;
				case 'whatsapp':
					$out[ $key ] = preg_replace( '/\D/', '', $v );
					break;
				case 'staff_url':
					$out[ $key ] = esc_url_raw( $v );
					break;
				case 'schema':
					$out[ $key ] = '0' === (string) $v ? '0' : '1';
					break;
				default:
					$out[ $key ] = sanitize_text_field( $v );
			}
		}
		return $out;
	}

	public static function page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$s = wp_parse_args( (array) get_option( 'ags_kit_settings', array() ), self::defaults() );
		?>
		<div class="wrap">
			<h1>AGS Site Kit – business details</h1>
			<p>These details appear in the footer, Contact page, policy pages and Google schema. Fill them once. <strong>Never put passwords or keys here</strong> – Google keys go in <code>wp-config.php</code> (see Tools → AGS Site Setup).</p>
			<form method="post" action="options.php">
				<?php settings_fields( 'ags_kit' ); ?>
				<table class="form-table" role="presentation">
					<?php foreach ( self::fields() as $key => $f ) : ?>
						<tr>
							<th scope="row"><label for="ags-<?php echo esc_attr( $key ); ?>"><?php echo esc_html( $f[0] ); ?></label></th>
							<td><input class="regular-text" id="ags-<?php echo esc_attr( $key ); ?>" name="ags_kit_settings[<?php echo esc_attr( $key ); ?>]" value="<?php echo esc_attr( $s[ $key ] ); ?>"></td>
						</tr>
					<?php endforeach; ?>
				</table>
				<?php submit_button(); ?>
			</form>
		</div>
		<?php
	}

	/** [ags_info key="phone" fallback="…"] */
	public static function info_shortcode( $atts ) {
		$atts = shortcode_atts( array( 'key' => '', 'fallback' => '' ), $atts );
		$v    = ags_kit_info( sanitize_key( $atts['key'] ) );
		return esc_html( '' !== $v ? $v : $atts['fallback'] );
	}

	/** [ags_disclaimer] – shown above forms and in the footer. */
	public static function disclaimer_shortcode() {
		return '<div class="ags-disclaimer" role="note">'
			. '<p><strong>AGS (Adithya Group of Services) is an independent private service centre. It is not a government office, a government service or an authorised agent of any government department, TTD, IRCTC or UIDAI.</strong> Official fees, if any, are paid on the official portal and are shown separately from AGS service charges. Approval, tickets and darshan slots are decided only by the department or organisation concerned.</p>'
			. '<p lang="te"><strong>AGS (ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్) ఒక స్వతంత్ర ప్రైవేట్ సేవా కేంద్రం. ఇది ప్రభుత్వ కార్యాలయం లేదా ప్రభుత్వ సేవ కాదు.</strong> ప్రభుత్వ ఫీజులు ఏమైనా ఉంటే అవి అధికారిక పోర్టల్‌లో మాత్రమే చెల్లించబడతాయి; AGS సేవా ఛార్జీలు వేరుగా చూపబడతాయి. ఆమోదం, టికెట్లు, దర్శనం స్లాట్లు సంబంధిత శాఖ లేదా సంస్థ మాత్రమే నిర్ణయిస్తుంది.</p>'
			. '</div>';
	}
}
