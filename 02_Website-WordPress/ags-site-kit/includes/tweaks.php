<?php
/**
 * Small but important changes:
 * - "Provider" → "Partner" wording in AGS Core (no plugin edit needed).
 * - Disclaimer above every AGS Core form.
 * - Security hardening: headers, no XML-RPC, no version leak, no user-list leak, generic login errors.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Tweaks {

	public static function init() {
		add_filter( 'gettext_ags-core', array( __CLASS__, 'partner_words' ), 10, 3 );
		add_filter( 'do_shortcode_tag', array( __CLASS__, 'add_disclaimer' ), 10, 2 );

		add_filter( 'xmlrpc_enabled', '__return_false' );
		add_filter( 'wp_headers', array( __CLASS__, 'headers' ) );
		remove_action( 'wp_head', 'wp_generator' );
		add_filter( 'the_generator', '__return_empty_string' );
		add_filter( 'rest_endpoints', array( __CLASS__, 'hide_users_endpoint' ) );
		add_action( 'template_redirect', array( __CLASS__, 'block_author_scan' ), 1 ); // before redirect_canonical
		add_filter( 'login_errors', fn() => 'Login failed. Please check your details and try again. · లాగిన్ విఫలమైంది.' );
	}

	public static function partner_words( $translation, $text, $domain ) {
		if ( false === stripos( $translation, 'provider' ) ) {
			return $translation;
		}
		return str_replace( array( 'Providers', 'providers', 'Provider', 'provider' ), array( 'Partners', 'partners', 'Partner', 'partner' ), $translation );
	}

	public static function add_disclaimer( $output, $tag ) {
		if ( in_array( $tag, array( 'ags_request_form', 'ags_provider_signup', 'ags_lead_form' ), true ) ) {
			return do_shortcode( '[ags_disclaimer]' ) . $output;
		}
		return $output;
	}

	public static function headers( $headers ) {
		$headers['X-Content-Type-Options'] = 'nosniff';
		$headers['X-Frame-Options']        = 'SAMEORIGIN';
		$headers['Referrer-Policy']        = 'strict-origin-when-cross-origin';
		$headers['Permissions-Policy']     = 'camera=(), microphone=(), geolocation=(), payment=()';
		if ( is_ssl() ) {
			$headers['Strict-Transport-Security'] = 'max-age=31536000';
		}
		return $headers;
	}

	public static function hide_users_endpoint( $endpoints ) {
		if ( ! is_user_logged_in() ) {
			unset( $endpoints['/wp/v2/users'], $endpoints['/wp/v2/users/(?P<id>[\d]+)'] );
		}
		return $endpoints;
	}

	public static function block_author_scan() {
		if ( is_author() || ( isset( $_GET['author'] ) && ! is_admin() ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			wp_safe_redirect( home_url( '/' ), 301 );
			exit;
		}
	}
}
