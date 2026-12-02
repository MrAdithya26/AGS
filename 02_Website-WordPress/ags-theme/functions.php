<?php
/**
 * AGS Theme – child theme of GeneratePress.
 *
 * Works alone, and works better with the "AGS Site Kit" plugin (it supplies the
 * business details: phone, WhatsApp, email, owner name).
 *
 * @package ags-theme
 */

defined( 'ABSPATH' ) || exit;

define( 'AGS_THEME_VERSION', '1.0.0' );

/**
 * Read a business detail saved in AGS Site Kit (Settings → AGS Site Kit).
 * Falls back to an empty string when the plugin is not active.
 */
function ags_theme_info( $key ) {
	if ( function_exists( 'ags_kit_info' ) ) {
		return ags_kit_info( $key );
	}
	return '';
}

/* ---------------------------------------------------------------- assets */

add_action(
	'wp_enqueue_scripts',
	function () {
		wp_enqueue_style( 'generatepress-parent', get_template_directory_uri() . '/style.css', array(), AGS_THEME_VERSION );
		wp_enqueue_style( 'ags-theme', get_stylesheet_uri(), array( 'generatepress-parent' ), AGS_THEME_VERSION );
		wp_register_script( 'ags-board', get_stylesheet_directory_uri() . '/assets/board.js', array(), AGS_THEME_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
	},
	20
);

/* Preload the two fonts used above the fold. */
add_action(
	'wp_head',
	function () {
		$base = get_stylesheet_directory_uri() . '/fonts/';
		foreach ( array( 'inter-latin-400-normal.woff2', 'inter-latin-700-normal.woff2' ) as $f ) {
			echo '<link rel="preload" href="' . esc_url( $base . $f ) . '" as="font" type="font/woff2" crossorigin>' . "\n";
		}
		echo '<meta name="theme-color" content="#0E1B34">' . "\n";
	},
	1
);

add_action(
	'after_setup_theme',
	function () {
		register_nav_menus( array( 'ags-footer' => __( 'AGS footer (policies)', 'ags-theme' ) ) );
		add_theme_support( 'responsive-embeds' );
		add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	}
);

/* No sidebars – cleaner on phones. */
add_filter( 'generate_sidebar_layout', fn() => 'no-sidebar' );

/* Full-width home page. */
add_filter(
	'body_class',
	function ( $classes ) {
		if ( is_front_page() ) {
			$classes[] = 'ags-home';
		}
		return $classes;
	}
);
add_action(
	'wp_head',
	function () {
		if ( is_front_page() ) {
			echo '<style>.ags-home .site.grid-container{max-width:none;padding:0}.ags-home .site-content{display:block;padding:0}.ags-home .content-area{width:100%}.ags-home .inside-article{padding:0!important;background:transparent!important;box-shadow:none}.ags-home .entry-content{margin:0}</style>' . "\n";
		}
	},
	30
);

/* ---------------------------------------------------------------- header brand */

function ags_theme_logo_svg() {
	return '<svg viewBox="0 0 48 48" role="img" aria-hidden="true" focusable="false"><rect width="48" height="48" rx="11" fill="#15274A"/><rect x="1" y="1" width="46" height="46" rx="10" fill="none" stroke="#F97316" stroke-opacity=".35"/><text x="24" y="28" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="700" font-size="15" fill="#fff" letter-spacing=".5">AGS</text><rect x="12" y="34" width="24" height="4" rx="2" fill="#F97316"/></svg>';
}

add_filter(
	'generate_site_title_output',
	function () {
		return '<a class="ags-brand" href="' . esc_url( home_url( '/' ) ) . '" rel="home">' . ags_theme_logo_svg()
			. '<span><b>AGS – Adithya Group of Services</b><small lang="te">ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్</small></span></a>';
	}
);
add_filter( 'generate_site_description_output', '__return_empty_string' );

/* Make the "Request" menu item a saffron button. */
add_filter(
	'nav_menu_css_class',
	function ( $classes, $item ) {
		if ( false !== strpos( (string) $item->url, '/request' ) ) {
			$classes[] = 'ags-menu-cta';
		}
		return $classes;
	},
	10,
	2
);

/* ---------------------------------------------------------------- departure board */

/**
 * [ags_board] – the railway-style departure board.
 * Optional: items="TTD DARSHAN|టీటీడీ దర్శనం;PAN CARD|పాన్ కార్డ్"
 */
add_shortcode(
	'ags_board',
	function ( $atts ) {
		$atts  = shortcode_atts( array( 'items' => '', 'label' => 'Now serving' ), $atts );
		$items = array(
			array( 'TTD DARSHAN', 'టీటీడీ దర్శనం' ),
			array( 'TRAIN TICKET', 'రైలు టికెట్' ),
			array( 'AADHAAR HELP', 'ఆధార్ సహాయం' ),
			array( 'PAN CARD', 'పాన్ కార్డ్' ),
			array( 'BUS TICKET', 'బస్సు టికెట్' ),
			array( 'CERTIFICATES', 'సర్టిఫికెట్లు' ),
			array( 'SCHEME APPLY', 'పథకాల దరఖాస్తు' ),
			array( 'BILL PAYMENT', 'బిల్లు చెల్లింపు' ),
		);
		if ( $atts['items'] ) {
			$items = array();
			foreach ( explode( ';', $atts['items'] ) as $pair ) {
				$p       = array_map( 'trim', explode( '|', $pair ) );
				$items[] = array( strtoupper( $p[0] ), $p[1] ?? '' );
			}
		}
		wp_enqueue_script( 'ags-board' );
		$width = 12;
		$first = str_pad( substr( $items[0][0], 0, $width ), $width );
		$cells = '';
		foreach ( str_split( $first ) as $ch ) {
			$cells .= '<span class="ags-board__cell">' . esc_html( ' ' === $ch ? "\u{00A0}" : $ch ) . '</span>';
		}
		return '<div class="ags-board" data-items="' . esc_attr( wp_json_encode( $items ) ) . '" data-width="' . (int) $width . '">'
			. '<span class="ags-board__label">' . esc_html( $atts['label'] ) . '</span>'
			. '<span class="ags-board__row" aria-live="off" aria-label="' . esc_attr( implode( ', ', wp_list_pluck( $items, 0 ) ) ) . '">' . $cells . '</span>'
			. '<span class="ags-board__te" lang="te">' . esc_html( $items[0][1] ) . '</span></div>';
	}
);

/* ---------------------------------------------------------------- footer */

add_filter( 'generate_copyright', '__return_empty_string' );

add_action(
	'generate_before_footer',
	function () {
		$phone = ags_theme_info( 'phone' );
		$email = ags_theme_info( 'email' );
		$hours = ags_theme_info( 'hours' );
		$area  = ags_theme_info( 'area' );
		?>
		<footer class="ags-footer" aria-label="<?php esc_attr_e( 'Site footer', 'ags-theme' ); ?>">
			<div class="ags-wrap">
				<div class="ags-footer__grid">
					<div>
						<a class="ags-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo ags_theme_logo_svg(); // phpcs:ignore WordPress.Security.EscapeOutput -- static SVG ?><span><b>AGS – Adithya Group of Services</b><small lang="te">ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్</small></span></a>
						<p style="margin-top:12px">Online services made easy – TTD, travel, ID documents, certificates, schemes and bill payments.<span class="te" lang="te">ఆన్‌లైన్ సేవలు ఇక సులభం.</span></p>
						<p>An ABD Innovations venture</p>
					</div>
					<div>
						<h4>Quick links</h4>
						<ul>
							<li><a href="<?php echo esc_url( home_url( '/services/' ) ); ?>">Services · సేవలు</a></li>
							<li><a href="<?php echo esc_url( home_url( '/request/' ) ); ?>">Request a service · సేవ కోరండి</a></li>
							<li><a href="<?php echo esc_url( home_url( '/track/' ) ); ?>">Track request · ట్రాక్ చేయండి</a></li>
							<li><a href="<?php echo esc_url( home_url( '/join/' ) ); ?>">Become a partner · భాగస్వామి</a></li>
							<li><a href="<?php echo esc_url( home_url( '/my-account/' ) ); ?>">Login · లాగిన్</a></li>
						</ul>
					</div>
					<div>
						<h4>Contact</h4>
						<ul>
							<?php if ( $phone ) : ?><li><a href="tel:<?php echo esc_attr( preg_replace( '/[^0-9+]/', '', $phone ) ); ?>">📞 <?php echo esc_html( $phone ); ?></a></li><?php endif; ?>
							<?php if ( $email ) : ?><li><a href="mailto:<?php echo esc_attr( $email ); ?>">✉️ <?php echo esc_html( $email ); ?></a></li><?php endif; ?>
							<li>🕘 <?php echo esc_html( $hours ? $hours : 'Mon–Sat, 9 AM – 8 PM' ); ?></li>
							<li>📍 <?php echo esc_html( $area ? $area : 'Srikakulam district, Andhra Pradesh' ); ?></li>
						</ul>
					</div>
				</div>
				<div class="ags-footer__legal">
					<?php
					if ( has_nav_menu( 'ags-footer' ) ) {
						wp_nav_menu(
							array(
								'theme_location' => 'ags-footer',
								'container'      => 'nav',
								'menu_class'     => 'ags-footer__menu',
								'depth'          => 1,
								'items_wrap'     => '<ul style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-bottom:14px">%3$s</ul>',
							)
						);
					}
					echo do_shortcode( '[ags_disclaimer]' );
					?>
					<p>© <?php echo esc_html( gmdate( 'Y' ) ); ?> AGS – Adithya Group of Services. All rights reserved. Names and logos of government departments, IRCTC, TTD, UIDAI and other organisations belong to their owners and are used only to describe the services we help with.</p>
				</div>
			</div>
		</footer>
		<?php
	}
);

/* Default disclaimer when AGS Site Kit is not active (the kit provides a richer one). */
if ( ! shortcode_exists( 'ags_disclaimer' ) ) {
	add_action(
		'init',
		function () {
			if ( ! shortcode_exists( 'ags_disclaimer' ) ) {
				add_shortcode(
					'ags_disclaimer',
					fn() => '<div class="ags-disclaimer"><p><strong>AGS is an independent private service centre. It is not a government office or government service.</strong></p><p lang="te">AGS ఒక స్వతంత్ర ప్రైవేట్ సేవా కేంద్రం. ఇది ప్రభుత్వ కార్యాలయం లేదా ప్రభుత్వ సేవ కాదు.</p></div>'
				);
			}
		},
		99
	);
}

/* ---------------------------------------------------------------- floating WhatsApp */

add_action(
	'wp_footer',
	function () {
		$wa   = preg_replace( '/\D/', '', (string) ags_theme_info( 'whatsapp' ) );
		$text = rawurlencode( 'Hello AGS, I need help with a service. / నమస్తే AGS, నాకు ఒక సేవ కావాలి.' );
		$href = $wa ? 'https://wa.me/' . $wa . '?text=' . $text : home_url( '/contact/' );
		echo '<a class="ags-wa" href="' . esc_url( $href ) . '" target="_blank" rel="noopener" aria-label="WhatsApp AGS">'
			. '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>'
			. '<span>WhatsApp us</span></a>';
	}
);
