<?php
/**
 * Tools → AGS Site Setup: a checklist plus one button that builds the whole site
 * (pages, menus, services, home page, WordPress settings). Safe to run again.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Setup {

	/** Our slug => AGS Core page key (AGS Core remembers these pages in the "ags_pages" option). */
	const CORE_MAP = array(
		'request'     => 'request',
		'track'       => 'track',
		'my-requests' => 'account',
		'partner'     => 'provider',
		'join'        => 'join',
	);

	const MAIN_MENU   = array( 'home', 'services', 'request', 'track', 'join', 'contact', 'my-account' );
	const FOOTER_MENU = array( 'about', 'how-it-works', 'contact', 'privacy', 'terms', 'refund', 'disclaimer', 'copyright', 'cookies', 'partner-terms', 'grievance' );

	public static function init() {
		add_action( 'init', fn() => add_post_type_support( 'page', 'excerpt' ) );
		add_action( 'admin_menu', fn() => add_management_page( 'AGS Site Setup', 'AGS Site Setup', 'manage_options', 'ags-site-setup', array( __CLASS__, 'page' ) ) );
		add_action( 'admin_notices', array( __CLASS__, 'activation_notice' ) );
	}

	public static function activation_notice() {
		if ( get_transient( 'ags_kit_activated' ) && current_user_can( 'manage_options' ) ) {
			delete_transient( 'ags_kit_activated' );
			echo '<div class="notice notice-success"><p><strong>AGS Site Kit is active.</strong> Next: <a href="' . esc_url( admin_url( 'options-general.php?page=ags-site-kit' ) ) . '">fill your business details</a>, then <a href="' . esc_url( admin_url( 'tools.php?page=ags-site-setup' ) ) . '">run AGS Site Setup</a>.</p></div>';
		}
	}

	private static function checks() {
		$theme = wp_get_theme();
		return array(
			array( 'GeneratePress parent theme installed', (bool) wp_get_theme( 'generatepress' )->exists(), 'Appearance → Themes → Add New → GeneratePress → Install (do not activate it; activate AGS Theme).' ),
			array( 'AGS Theme active', 'ags-theme' === $theme->get_stylesheet(), 'Appearance → Themes → Add New → Upload → ags-theme zip → Activate.' ),
			array( 'AGS Core plugin active', taxonomy_exists( 'ags_service' ), 'Plugins → Add New → Upload → ags-core zip → Activate.' ),
			array( 'Business details filled', '' !== ags_kit_info( 'whatsapp' ) && '' !== ags_kit_info( 'owner_name' ), 'Settings → AGS Site Kit.' ),
			array( 'Grievance officer filled', '' !== ags_kit_info( 'grievance_email' ), 'Settings → AGS Site Kit → Grievance fields.' ),
			array( 'Google sign-in keys in wp-config.php', AGS_Kit_Google_Login::enabled(), 'See "Google sign-in" below.' ),
			array( 'HTTPS (SSL) working', is_ssl() || 0 === strpos( home_url(), 'https://' ), 'hPanel → Security → SSL → Install + Force HTTPS.' ),
			array( 'Hidden from Google until launch day', ! get_option( 'blog_public' ), 'Settings → Reading → tick "Discourage search engines" until 31 Dec; untick on launch morning.' ),
		);
	}

	public static function page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$log = array();
		if ( isset( $_POST['ags_run_setup'] ) && check_admin_referer( 'ags_run_setup' ) ) {
			$log = self::run(
				array(
					'pages'      => ! empty( $_POST['pages'] ),
					'overwrite'  => ! empty( $_POST['overwrite'] ),
					'services'   => ! empty( $_POST['services'] ),
					'remove_old' => ! empty( $_POST['remove_old'] ),
					'menus'      => ! empty( $_POST['menus'] ),
					'settings'   => ! empty( $_POST['settings'] ),
				)
			);
		}
		?>
		<div class="wrap">
			<h1>AGS Site Setup</h1>
			<?php if ( $log ) : ?>
				<div class="notice notice-success"><p><strong>Setup finished:</strong></p><ul style="list-style:disc;margin-left:20px">
				<?php foreach ( $log as $line ) : ?><li><?php echo esc_html( $line ); ?></li><?php endforeach; ?>
				</ul><p><a class="button button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank">View website</a></p></div>
			<?php endif; ?>

			<h2>1. Checklist</h2>
			<table class="widefat striped" style="max-width:900px"><tbody>
			<?php foreach ( self::checks() as $c ) : ?>
				<tr><td style="width:30px"><?php echo $c[1] ? '✅' : '⬜'; ?></td><td><strong><?php echo esc_html( $c[0] ); ?></strong><?php if ( ! $c[1] ) : ?><br><span class="description"><?php echo esc_html( $c[2] ); ?></span><?php endif; ?></td></tr>
			<?php endforeach; ?>
			</tbody></table>

			<h2>2. Build the website</h2>
			<form method="post">
				<?php wp_nonce_field( 'ags_run_setup' ); ?>
				<p><label><input type="checkbox" name="pages" value="1" checked> Create all pages (Home, Services, Request, Track, Login, Partner, About, Contact, and 8 policy pages)</label></p>
				<p style="margin-left:24px"><label><input type="checkbox" name="overwrite" value="1"> Replace text of pages that already exist (leave unticked to keep your own edits)</label></p>
				<p><label><input type="checkbox" name="services" value="1" checked> Add the 25 online-service departments to AGS Core</label></p>
				<p style="margin-left:24px"><label><input type="checkbox" name="remove_old" value="1" checked> Remove old home-service categories (only ones no request uses)</label></p>
				<p><label><input type="checkbox" name="menus" value="1" checked> Create the top menu and footer menu</label></p>
				<p><label><input type="checkbox" name="settings" value="1" checked> WordPress settings: home page, Kolkata time, d/m/Y dates, "Post name" links, comments off, customer sign-up on</label></p>
				<?php submit_button( 'Run AGS Site Setup', 'primary', 'ags_run_setup' ); ?>
			</form>

			<h2>3. Google sign-in (one time, free)</h2>
			<ol style="max-width:900px">
				<li>Open <code>console.cloud.google.com</code> with the AGS Gmail → create project <strong>AGS Website</strong>.</li>
				<li>APIs &amp; Services → <strong>OAuth consent screen</strong> (Google Auth Platform) → External → App name <em>AGS – Adithya Group of Services</em>, support email = AGS Gmail, app home page <code><?php echo esc_html( home_url( '/' ) ); ?></code>, privacy policy <code><?php echo esc_html( home_url( '/privacy/' ) ); ?></code>, terms <code><?php echo esc_html( home_url( '/terms/' ) ); ?></code>, authorised domain <code><?php echo esc_html( wp_parse_url( home_url(), PHP_URL_HOST ) ); ?></code>. Scopes: only <em>openid, email, profile</em>. Publish the app (these basic scopes need no paid review).</li>
				<li>Credentials → Create credentials → <strong>OAuth client ID</strong> → Web application → Authorised redirect URI:<br><input type="text" readonly class="large-text code" value="<?php echo esc_attr( AGS_Kit_Google_Login::redirect_uri() ); ?>" onclick="this.select()"></li>
				<li>Copy the Client ID and Client secret into <strong>hPanel → File Manager → public_html/wp-config.php</strong>, above <code>/* That's all, stop editing! */</code>:
<textarea readonly class="large-text code" rows="3" onclick="this.select()">define( 'AGS_GOOGLE_CLIENT_ID', 'PASTE-CLIENT-ID.apps.googleusercontent.com' );
define( 'AGS_GOOGLE_CLIENT_SECRET', 'PASTE-CLIENT-SECRET' );</textarea>
				Save the secret also in Google Password Manager. Never put it in GitHub, chat or a page.</li>
				<li>Open <a href="<?php echo esc_url( home_url( '/my-account/' ) ); ?>" target="_blank">My Account</a> in a private window and test "Continue with Google".</li>
			</ol>
			<p class="description">Admin and staff accounts cannot use Google sign-in on purpose – they keep password + 2-step login (Wordfence).</p>
		</div>
		<?php
	}

	public static function run( array $o ) {
		$log = array();
		$ids = (array) get_option( 'ags_kit_pages', array() );

		if ( $o['services'] ) {
			$log = array_merge( $log, AGS_Kit_Catalogue::seed( $o['remove_old'] ) );
		}

		if ( $o['pages'] ) {
			$core    = (array) get_option( 'ags_pages', array() );
			$created = 0;
			$updated = 0;
			foreach ( AGS_Kit_Pages::all() as $slug => $p ) {
				$existing = null;
				if ( isset( self::CORE_MAP[ $slug ] ) && ! empty( $core[ self::CORE_MAP[ $slug ] ] ) ) {
					$existing = get_post( (int) $core[ self::CORE_MAP[ $slug ] ] );
				}
				if ( ! $existing && ! empty( $ids[ $slug ] ) ) {
					$existing = get_post( (int) $ids[ $slug ] );
				}
				if ( ! $existing ) {
					$existing = get_page_by_path( $slug );
				}
				$data = array(
					'post_type'    => 'page',
					'post_status'  => 'publish',
					'post_title'   => $p[0],
					'post_name'    => $slug,
					'post_content' => $p[1],
					'post_excerpt' => $p[2],
				);
				$is_core = isset( self::CORE_MAP[ $slug ] );
				if ( $existing && 'trash' !== $existing->post_status ) {
					if ( $o['overwrite'] || $is_core ) {
						$data['ID'] = $existing->ID;
						wp_update_post( wp_slash( $data ) );
						++$updated;
					}
					$id = $existing->ID;
				} else {
					$id = wp_insert_post( wp_slash( $data ) );
					++$created;
				}
				if ( $id && ! is_wp_error( $id ) ) {
					$ids[ $slug ] = (int) $id;
					if ( $is_core ) {
						$core[ self::CORE_MAP[ $slug ] ] = (int) $id;
					}
				}
			}
			update_option( 'ags_kit_pages', $ids );
			update_option( 'ags_pages', $core );
			$log[] = "Pages: {$created} created, {$updated} updated (AGS Core pages renamed to short addresses like /request/).";
		}

		if ( $o['menus'] ) {
			$log[] = self::menu( 'AGS Main', self::MAIN_MENU, 'primary', $ids, array( 'home' => 'Home', 'request' => 'Request', 'track' => 'Track', 'join' => 'Become a Partner', 'my-account' => 'Login' ) );
			$log[] = self::menu( 'AGS Footer', self::FOOTER_MENU, 'ags-footer', $ids, array( 'refund' => 'Refunds', 'copyright' => 'Copyright', 'cookies' => 'Cookies' ) );
		}

		if ( $o['settings'] ) {
			if ( ! empty( $ids['home'] ) ) {
				update_option( 'show_on_front', 'page' );
				update_option( 'page_on_front', (int) $ids['home'] );
			}
			update_option( 'blogname', 'AGS – Adithya Group of Services' );
			update_option( 'blogdescription', 'Online services made easy – Srikakulam' );
			update_option( 'timezone_string', 'Asia/Kolkata' );
			update_option( 'date_format', 'd/m/Y' );
			update_option( 'time_format', 'g:i A' );
			update_option( 'start_of_week', 1 );
			update_option( 'default_comment_status', 'closed' );
			update_option( 'default_ping_status', 'closed' );
			update_option( 'users_can_register', 1 );
			update_option( 'default_role', 'subscriber' );
			update_option( 'permalink_structure', '/%postname%/' );
			flush_rewrite_rules();
			$log[] = 'WordPress settings done: home page, Kolkata time, d/m/Y, Post-name links, comments off, customer sign-up on.';
		}
		return $log;
	}

	private static function menu( $name, array $slugs, $location, array $ids, array $labels ) {
		$menu = wp_get_nav_menu_object( $name );
		if ( $menu ) {
			foreach ( (array) wp_get_nav_menu_items( $menu->term_id ) as $item ) {
				wp_delete_post( $item->ID, true );
			}
			$menu_id = $menu->term_id;
		} else {
			$menu_id = wp_create_nav_menu( $name );
			if ( is_wp_error( $menu_id ) ) {
				return 'Menu ' . $name . ' could not be created.';
			}
		}
		$n = 0;
		foreach ( $slugs as $slug ) {
			if ( empty( $ids[ $slug ] ) ) {
				continue;
			}
			wp_update_nav_menu_item(
				$menu_id,
				0,
				array(
					'menu-item-title'     => $labels[ $slug ] ?? get_the_title( $ids[ $slug ] ),
					'menu-item-object'    => 'page',
					'menu-item-object-id' => (int) $ids[ $slug ],
					'menu-item-type'      => 'post_type',
					'menu-item-status'    => 'publish',
					'menu-item-position'  => ++$n,
				)
			);
		}
		$locations              = (array) get_theme_mod( 'nav_menu_locations', array() );
		$locations[ $location ] = $menu_id;
		set_theme_mod( 'nav_menu_locations', $locations );
		return "Menu “{$name}” ready with {$n} links.";
	}
}
