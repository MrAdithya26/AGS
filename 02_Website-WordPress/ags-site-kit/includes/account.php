<?php
/**
 * [ags_account] – one page for customers and partners: Google sign-in, login with email,
 * create account with email, and links once logged in. Keeps customers/partners out of wp-admin.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Account {

	public static function init() {
		add_action( 'init', fn() => add_shortcode( 'ags_account', array( __CLASS__, 'shortcode' ) ) );
		add_action( 'admin_init', array( __CLASS__, 'keep_out_of_admin' ) );
		add_filter( 'show_admin_bar', array( __CLASS__, 'admin_bar' ) );
		add_filter( 'login_redirect', array( __CLASS__, 'login_redirect' ), 10, 3 );
		add_action( 'login_enqueue_scripts', array( __CLASS__, 'login_style' ) );
		add_filter( 'login_headerurl', fn() => home_url( '/' ) );
		add_filter( 'login_headertext', fn() => 'AGS – Adithya Group of Services' );
	}

	private static function is_back_office( $user = null ) {
		$user = $user ? $user : wp_get_current_user();
		return $user && ( user_can( $user, 'edit_posts' ) || user_can( $user, 'manage_ags' ) );
	}

	public static function shortcode() {
		if ( is_user_logged_in() ) {
			$u     = wp_get_current_user();
			$links = array(
				home_url( '/my-requests/' ) => 'My requests · నా అభ్యర్థనలు',
				home_url( '/request/' )     => 'New request · కొత్త అభ్యర్థన',
				home_url( '/track/' )       => 'Track a request · ట్రాక్',
			);
			if ( in_array( 'ags_provider', (array) $u->roles, true ) ) {
				$links = array( home_url( '/partner/' ) => 'Partner dashboard · భాగస్వామి డ్యాష్‌బోర్డ్' ) + $links;
			}
			if ( self::is_back_office( $u ) ) {
				$links[ admin_url() ] = 'Website admin';
				$staff                = ags_kit_info( 'staff_url' );
				if ( $staff ) {
					$links[ $staff ] = 'Staff app (CRM)';
				}
			}
			$out = '<div class="ags-card"><h2 style="margin-top:0">Namaste, ' . esc_html( $u->display_name ) . ' 🙏</h2><p class="ags-muted">' . esc_html( $u->user_email ) . '</p><div class="ags-cta">';
			$first = true;
			foreach ( $links as $url => $label ) {
				$out  .= '<a class="ags-btn ' . ( $first ? 'ags-btn--primary' : 'ags-btn--ghost' ) . '" href="' . esc_url( $url ) . '">' . esc_html( $label ) . '</a>';
				$first = false;
			}
			$out .= '</div><p style="margin-top:18px"><a href="' . esc_url( wp_logout_url( home_url( '/' ) ) ) . '">Log out · లాగ్ అవుట్</a></p></div>';
			return $out;
		}

		$form = wp_login_form(
			array(
				'echo'           => false,
				'redirect'       => home_url( '/my-account/' ),
				'label_username' => 'Email or username · ఈమెయిల్',
				'label_password' => 'Password · పాస్‌వర్డ్',
				'label_log_in'   => 'Log in · లాగిన్',
				'remember'       => true,
			)
		);
		$out  = '<div class="ags-card ags-form" style="max-width:520px">';
		$out .= '<h2 style="margin-top:0">Login · లాగిన్</h2>';
		$out .= '<p class="ags-muted">Customers and partners: sign in to see your requests. · మీ అభ్యర్థనలు చూడటానికి లాగిన్ అవ్వండి.</p>';
		$out .= $form;
		$out .= '<p><a href="' . esc_url( wp_lostpassword_url( home_url( '/my-account/' ) ) ) . '">Forgot password? · పాస్‌వర్డ్ మర్చిపోయారా?</a></p>';
		if ( get_option( 'users_can_register' ) ) {
			$out .= '<p>New here? <a href="' . esc_url( wp_registration_url() ) . '"><strong>Create an account with your email</strong></a> · కొత్త ఖాతా తెరవండి</p>';
		}
		$out .= '<p class="ags-muted" style="font-size:.85rem">By continuing you agree to our <a href="' . esc_url( home_url( '/terms/' ) ) . '">Terms</a> and <a href="' . esc_url( home_url( '/privacy/' ) ) . '">Privacy Policy</a>. Staff use the <a href="' . esc_url( ags_kit_info( 'staff_url' ) ) . '">staff app</a>.</p>';
		return $out . '</div>';
	}

	public static function keep_out_of_admin() {
		global $pagenow;
		// admin-post.php carries the AGS Core forms (requests, partner actions) – never block it.
		if ( wp_doing_ajax() || 'admin-post.php' === $pagenow || ! is_user_logged_in() || self::is_back_office() ) {
			return;
		}
		wp_safe_redirect( home_url( '/my-account/' ) );
		exit;
	}

	public static function admin_bar( $show ) {
		return self::is_back_office() ? $show : false;
	}

	public static function login_redirect( $to, $requested, $user ) {
		if ( $user instanceof WP_User && ! self::is_back_office( $user ) ) {
			return ( $requested && false === strpos( $requested, 'wp-admin' ) ) ? $requested : home_url( '/my-account/' );
		}
		return $to;
	}

	public static function login_style() {
		$css = 'body.login{background:#F4F6FA;font-family:Inter,"Noto Sans Telugu",system-ui,sans-serif}'
			. '.login h1 a{background:none!important;width:auto!important;height:auto!important;text-indent:0!important;font-size:20px;font-weight:700;color:#0E1B34!important}'
			. '.login form{border-radius:12px;border:1px solid #E3E8EF;box-shadow:0 4px 16px rgba(15,23,42,.06)}'
			. '.wp-core-ui .button-primary{background:#C2410C;border-color:#C2410C;min-height:44px;padding:0 18px}'
			. '.wp-core-ui .button-primary:hover{background:#9A3412;border-color:#9A3412}'
			. '.login #nav a,.login #backtoblog a{color:#C2410C}'
			. '.ags-google-btn{display:flex;align-items:center;justify-content:center;gap:10px;min-height:44px;border:1px solid #747775;border-radius:8px;background:#fff;color:#1F1F1F;font-weight:600;text-decoration:none}'
			. '.ags-google-btn svg{width:20px;height:20px}.ags-or{display:flex;align-items:center;gap:8px;color:#64748B;font-size:12px;margin:12px 0}.ags-or:before,.ags-or:after{content:"";flex:1;height:1px;background:#E3E8EF}';
		wp_add_inline_style( 'login', $css );
	}
}
