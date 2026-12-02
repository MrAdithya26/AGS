<?php
/**
 * Plugin Name:       AGS Site Kit
 * Plugin URI:        https://agsservices.in/
 * Description:       Everything around AGS Core for agsservices.in: one-click page setup, online-services catalogue, Google sign-in (OAuth 2.0 / OpenID Connect), login with email, SEO schema, legal pages (privacy, terms, refund, disclaimer, copyright, cookies, partner terms, grievance), disclaimers and security hardening.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            ABD Innovations
 * License:           GPL-2.0-or-later
 * Text Domain:       ags-site-kit
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

define( 'AGS_KIT_VERSION', '1.0.0' );
define( 'AGS_KIT_FILE', __FILE__ );
define( 'AGS_KIT_DIR', plugin_dir_path( __FILE__ ) );
define( 'AGS_KIT_URL', plugin_dir_url( __FILE__ ) );

require_once AGS_KIT_DIR . 'includes/catalogue.php';
require_once AGS_KIT_DIR . 'includes/settings.php';
require_once AGS_KIT_DIR . 'includes/google-login.php';
require_once AGS_KIT_DIR . 'includes/account.php';
require_once AGS_KIT_DIR . 'includes/seo.php';
require_once AGS_KIT_DIR . 'includes/tweaks.php';
require_once AGS_KIT_DIR . 'includes/pages.php';
require_once AGS_KIT_DIR . 'includes/setup.php';

AGS_Kit_Settings::init();
AGS_Kit_Google_Login::init();
AGS_Kit_Account::init();
AGS_Kit_SEO::init();
AGS_Kit_Tweaks::init();
AGS_Kit_Setup::init();

add_action(
	'plugins_loaded',
	function () {
		add_shortcode( 'ags_departments', array( 'AGS_Kit_Catalogue', 'shortcode' ) );
	}
);

register_activation_hook(
	__FILE__,
	function () {
		add_option( 'ags_kit_settings', AGS_Kit_Settings::defaults() );
		set_transient( 'ags_kit_activated', 1, 300 );
	}
);

add_filter(
	'plugin_action_links_' . plugin_basename( __FILE__ ),
	function ( $links ) {
		array_unshift(
			$links,
			'<a href="' . esc_url( admin_url( 'tools.php?page=ags-site-setup' ) ) . '">' . esc_html__( 'Setup', 'ags-site-kit' ) . '</a>',
			'<a href="' . esc_url( admin_url( 'options-general.php?page=ags-site-kit' ) ) . '">' . esc_html__( 'Settings', 'ags-site-kit' ) . '</a>'
		);
		return $links;
	}
);
