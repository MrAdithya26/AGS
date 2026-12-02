<?php
/**
 * "Continue with Google" – OAuth 2.0 authorization-code flow with PKCE (OpenID Connect).
 *
 * Keys live ONLY in wp-config.php:
 *   define( 'AGS_GOOGLE_CLIENT_ID', 'xxxx.apps.googleusercontent.com' );
 *   define( 'AGS_GOOGLE_CLIENT_SECRET', 'xxxx' );
 * Authorised redirect URI to add in Google Cloud Console:
 *   https://agsservices.in/?ags_google=callback
 *
 * Safety:
 * - state + PKCE + a browser-bound cookie stop forged / replayed logins.
 * - The ID token comes straight from Google's token endpoint over TLS, so its claims are trusted
 *   (OpenID Connect Core 3.1.3.7); aud, iss, exp and email_verified are still checked.
 * - Accounts with admin/manager powers cannot sign in with Google (they keep password + 2FA),
 *   unless AGS_GOOGLE_ALLOW_ADMINS is defined as true.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Google_Login {

	const AUTH_URL  = 'https://accounts.google.com/o/oauth2/v2/auth';
	const TOKEN_URL = 'https://oauth2.googleapis.com/token';
	const COOKIE    = 'ags_g_state';

	public static function init() {
		add_action( 'init', array( __CLASS__, 'route' ), 1 );
		add_action( 'init', fn() => add_shortcode( 'ags_google_login', array( __CLASS__, 'shortcode' ) ) );
		add_action( 'login_form', array( __CLASS__, 'login_page_button' ) );
		add_action( 'register_form', array( __CLASS__, 'login_page_button' ) );
		add_filter( 'login_form_top', array( __CLASS__, 'login_form_top' ), 10, 2 );
		add_filter( 'login_message', array( __CLASS__, 'login_error_message' ) );
	}

	public static function enabled() {
		return defined( 'AGS_GOOGLE_CLIENT_ID' ) && AGS_GOOGLE_CLIENT_ID && defined( 'AGS_GOOGLE_CLIENT_SECRET' ) && AGS_GOOGLE_CLIENT_SECRET;
	}

	public static function redirect_uri() {
		return add_query_arg( 'ags_google', 'callback', home_url( '/' ) );
	}

	public static function start_url( $redirect_to = '' ) {
		$args = array( 'ags_google' => 'start' );
		if ( $redirect_to ) {
			$args['redirect_to'] = rawurlencode( $redirect_to );
		}
		return add_query_arg( $args, home_url( '/' ) );
	}

	/* ------------------------------------------------------------ button */

	public static function button( $redirect_to = '' ) {
		if ( ! self::enabled() ) {
			return current_user_can( 'manage_options' ) ? '<p class="ags-muted"><em>Google sign-in is off: add AGS_GOOGLE_CLIENT_ID and AGS_GOOGLE_CLIENT_SECRET to wp-config.php (Tools → AGS Site Setup shows how).</em></p>' : '';
		}
		$g = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.2-8.5 2.2-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
		return '<a class="ags-google-btn" href="' . esc_url( self::start_url( $redirect_to ) ) . '" rel="nofollow">' . $g . '<span>Continue with Google · గూగుల్‌తో కొనసాగండి</span></a>';
	}

	public static function shortcode( $atts ) {
		$atts = shortcode_atts( array( 'redirect' => '' ), $atts );
		return is_user_logged_in() ? '' : self::button( $atts['redirect'] ? $atts['redirect'] : home_url( '/my-account/' ) );
	}

	public static function login_page_button() {
		if ( ! self::enabled() ) {
			return;
		}
		$redirect = isset( $_REQUEST['redirect_to'] ) ? esc_url_raw( wp_unslash( $_REQUEST['redirect_to'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		echo '<div style="margin:0 0 16px">' . self::button( $redirect ) . '<div class="ags-or">or · లేదా</div></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
	}

	/** Adds the button above wp_login_form() (used by AGS Core and the My Account page). */
	public static function login_form_top( $html, $args ) {
		if ( ! self::enabled() ) {
			return $html;
		}
		return $html . '<div style="margin-bottom:12px">' . self::button( $args['redirect'] ?? '' ) . '<div class="ags-or">or login with email · లేదా ఈమెయిల్‌తో</div></div>';
	}

	public static function login_error_message( $message ) {
		$code = isset( $_GET['ags_google_error'] ) ? sanitize_key( wp_unslash( $_GET['ags_google_error'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		if ( ! $code ) {
			return $message;
		}
		$texts = array(
			'state'       => 'Your Google sign-in expired. Please try again.',
			'denied'      => 'Google sign-in was cancelled.',
			'token'       => 'Google did not confirm the sign-in. Please try again.',
			'unverified'  => 'Your Google email is not verified. Please verify it with Google first.',
			'staff'       => 'This account has staff/admin powers. Please log in with username, password and 2-step code.',
			'closed'      => 'New sign-ups are closed right now. Please contact AGS.',
			'create'      => 'We could not create your account. Please contact AGS.',
			'off'         => 'Google sign-in is not set up yet.',
		);
		$text = $texts[ $code ] ?? 'Google sign-in failed. Please try again.';
		return $message . '<div id="login_error" class="notice notice-error"><p>' . esc_html( $text ) . '</p></div>';
	}

	/* ------------------------------------------------------------ flow */

	public static function route() {
		if ( empty( $_GET['ags_google'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return;
		}
		$step = sanitize_key( wp_unslash( $_GET['ags_google'] ) ); // phpcs:ignore WordPress.Security.NonceVerification
		nocache_headers();
		if ( ! self::enabled() ) {
			self::fail( 'off' );
		}
		if ( 'start' === $step ) {
			self::start();
		} elseif ( 'callback' === $step ) {
			self::callback();
		}
	}

	private static function b64url( $bin ) {
		return rtrim( strtr( base64_encode( $bin ), '+/', '-_' ), '=' );
	}

	private static function start() {
		$redirect = isset( $_GET['redirect_to'] ) ? wp_validate_redirect( esc_url_raw( rawurldecode( wp_unslash( $_GET['redirect_to'] ) ) ), '' ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		$state    = self::b64url( random_bytes( 24 ) );
		$verifier = self::b64url( random_bytes( 48 ) );
		$browser  = self::b64url( random_bytes( 24 ) );
		set_transient(
			'ags_g_' . hash( 'sha256', $state ),
			array(
				'verifier' => $verifier,
				'browser'  => hash( 'sha256', $browser ),
				'redirect' => $redirect,
			),
			10 * MINUTE_IN_SECONDS
		);
		setcookie(
			self::COOKIE,
			$browser,
			array(
				'expires'  => time() + 600,
				'path'     => COOKIEPATH ? COOKIEPATH : '/',
				'domain'   => COOKIE_DOMAIN,
				'secure'   => is_ssl(),
				'httponly' => true,
				'samesite' => 'Lax',
			)
		);
		$url = self::AUTH_URL . '?' . http_build_query(
			array(
				'client_id'             => AGS_GOOGLE_CLIENT_ID,
				'redirect_uri'          => self::redirect_uri(),
				'response_type'         => 'code',
				'scope'                 => 'openid email profile',
				'state'                 => $state,
				'code_challenge'        => self::b64url( hash( 'sha256', $verifier, true ) ),
				'code_challenge_method' => 'S256',
				'prompt'                => 'select_account',
				'access_type'           => 'online',
			),
			'',
			'&',
			PHP_QUERY_RFC3986
		);
		wp_redirect( $url ); // phpcs:ignore WordPress.Security.SafeRedirect -- Google, fixed host
		exit;
	}

	private static function callback() {
		// phpcs:disable WordPress.Security.NonceVerification -- OAuth state is the CSRF check.
		if ( isset( $_GET['error'] ) ) {
			self::fail( 'denied' );
		}
		$state = isset( $_GET['state'] ) ? sanitize_text_field( wp_unslash( $_GET['state'] ) ) : '';
		$code  = isset( $_GET['code'] ) ? sanitize_text_field( wp_unslash( $_GET['code'] ) ) : '';
		// phpcs:enable
		$key    = 'ags_g_' . hash( 'sha256', $state );
		$saved  = $state ? get_transient( $key ) : false;
		$cookie = isset( $_COOKIE[ self::COOKIE ] ) ? sanitize_text_field( wp_unslash( $_COOKIE[ self::COOKIE ] ) ) : '';
		delete_transient( $key );
		setcookie( self::COOKIE, '', time() - 3600, COOKIEPATH ? COOKIEPATH : '/', COOKIE_DOMAIN, is_ssl(), true );
		if ( ! $saved || ! $code || ! $cookie || ! hash_equals( $saved['browser'], hash( 'sha256', $cookie ) ) ) {
			self::fail( 'state' );
		}

		$res = wp_remote_post(
			self::TOKEN_URL,
			array(
				'timeout' => 15,
				'body'    => array(
					'code'          => $code,
					'client_id'     => AGS_GOOGLE_CLIENT_ID,
					'client_secret' => AGS_GOOGLE_CLIENT_SECRET,
					'redirect_uri'  => self::redirect_uri(),
					'grant_type'    => 'authorization_code',
					'code_verifier' => $saved['verifier'],
				),
			)
		);
		if ( is_wp_error( $res ) || 200 !== (int) wp_remote_retrieve_response_code( $res ) ) {
			self::fail( 'token' );
		}
		$body   = json_decode( wp_remote_retrieve_body( $res ), true );
		$claims = self::claims( $body['id_token'] ?? '' );
		if ( ! $claims ) {
			self::fail( 'token' );
		}
		if ( empty( $claims['email_verified'] ) || true !== filter_var( $claims['email_verified'], FILTER_VALIDATE_BOOLEAN ) ) {
			self::fail( 'unverified' );
		}

		$user = self::find_or_create_user( $claims );
		if ( is_wp_error( $user ) ) {
			self::fail( $user->get_error_code() );
		}
		wp_clear_auth_cookie();
		wp_set_current_user( $user->ID );
		wp_set_auth_cookie( $user->ID, true, is_ssl() );
		do_action( 'wp_login', $user->user_login, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals -- core hook
		$to = $saved['redirect'] ? $saved['redirect'] : home_url( '/my-account/' );
		wp_safe_redirect( $to );
		exit;
	}

	/** Decode and check the ID token claims (token came directly from Google over TLS). */
	private static function claims( $jwt ) {
		$parts = explode( '.', (string) $jwt );
		if ( 3 !== count( $parts ) ) {
			return false;
		}
		$c = json_decode( base64_decode( strtr( $parts[1], '-_', '+/' ) ), true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions
		if ( ! is_array( $c ) ) {
			return false;
		}
		$aud_ok = ( $c['aud'] ?? '' ) === AGS_GOOGLE_CLIENT_ID;
		$iss_ok = in_array( $c['iss'] ?? '', array( 'https://accounts.google.com', 'accounts.google.com' ), true );
		$exp_ok = (int) ( $c['exp'] ?? 0 ) > time() - 60;
		if ( ! $aud_ok || ! $iss_ok || ! $exp_ok || empty( $c['sub'] ) || empty( $c['email'] ) || ! is_email( $c['email'] ) ) {
			return false;
		}
		return $c;
	}

	private static function is_privileged( WP_User $user ) {
		if ( defined( 'AGS_GOOGLE_ALLOW_ADMINS' ) && AGS_GOOGLE_ALLOW_ADMINS ) {
			return false;
		}
		return user_can( $user, 'edit_posts' ) || user_can( $user, 'manage_options' ) || user_can( $user, 'manage_ags' );
	}

	private static function find_or_create_user( array $c ) {
		$sub   = sanitize_text_field( $c['sub'] );
		$email = sanitize_email( $c['email'] );

		$found = get_users( array( 'meta_key' => 'ags_google_sub', 'meta_value' => $sub, 'number' => 1 ) ); // phpcs:ignore WordPress.DB.SlowDBQuery
		$user  = $found ? $found[0] : get_user_by( 'email', $email );

		if ( $user ) {
			if ( self::is_privileged( $user ) ) {
				return new WP_Error( 'staff' );
			}
			update_user_meta( $user->ID, 'ags_google_sub', $sub );
			return $user;
		}

		if ( ! get_option( 'users_can_register' ) ) {
			return new WP_Error( 'closed' );
		}
		$base  = sanitize_user( strstr( $email, '@', true ), true );
		$base  = $base ? $base : 'customer';
		$login = $base;
		$i     = 1;
		while ( username_exists( $login ) ) {
			$login = $base . ( ++$i );
		}
		$id = wp_insert_user(
			array(
				'user_login'   => $login,
				'user_email'   => $email,
				'user_pass'    => wp_generate_password( 32, true, true ),
				'first_name'   => sanitize_text_field( $c['given_name'] ?? '' ),
				'last_name'    => sanitize_text_field( $c['family_name'] ?? '' ),
				'display_name' => sanitize_text_field( $c['name'] ?? $login ),
				'role'         => 'subscriber',
			)
		);
		if ( is_wp_error( $id ) ) {
			return new WP_Error( 'create' );
		}
		update_user_meta( $id, 'ags_google_sub', $sub );
		update_user_meta( $id, 'ags_signup_source', 'google' );
		return get_user_by( 'id', $id );
	}

	private static function fail( $code ) {
		wp_safe_redirect( add_query_arg( 'ags_google_error', $code, wp_login_url() ) );
		exit;
	}
}
