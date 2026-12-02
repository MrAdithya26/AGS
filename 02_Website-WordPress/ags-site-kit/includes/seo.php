<?php
/**
 * SEO: LocalBusiness + Service schema (JSON-LD), safe fallback meta/Open Graph when no SEO plugin
 * is active, noindex for private pages, en-IN language tag.
 * Rank Math (recommended) handles titles, sitemaps and breadcrumbs; this adds what it lacks.
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_SEO {

	/** Pages that must never appear in Google. */
	public static function private_slugs() {
		return array( 'my-account', 'my-requests', 'partner', 'track' );
	}

	public static function init() {
		add_action( 'wp_head', array( __CLASS__, 'schema' ), 20 );
		add_action( 'wp_head', array( __CLASS__, 'fallback_meta' ), 5 );
		add_filter( 'wp_robots', array( __CLASS__, 'robots' ) );
		add_filter( 'language_attributes', array( __CLASS__, 'lang' ) );
		add_filter( 'rank_math/frontend/robots', array( __CLASS__, 'rank_math_robots' ) );
	}

	private static function seo_plugin_active() {
		return defined( 'RANK_MATH_VERSION' ) || defined( 'WPSEO_VERSION' ) || defined( 'AIOSEO_VERSION' ) || defined( 'SEOPRESS_VERSION' );
	}

	private static function is_private() {
		return is_page( self::private_slugs() );
	}

	public static function lang( $output ) {
		return preg_replace( '/lang="[^"]*"/', 'lang="en-IN"', $output );
	}

	public static function robots( $robots ) {
		if ( self::is_private() ) {
			$robots['noindex']  = true;
			$robots['nofollow'] = true;
			unset( $robots['max-image-preview'] );
		}
		return $robots;
	}

	public static function rank_math_robots( $robots ) {
		if ( self::is_private() ) {
			$robots['index']  = 'noindex';
			$robots['follow'] = 'nofollow';
		}
		return $robots;
	}

	public static function fallback_meta() {
		if ( self::seo_plugin_active() || ! is_singular() ) {
			return;
		}
		$post = get_queried_object();
		$desc = has_excerpt( $post ) ? get_the_excerpt( $post ) : wp_trim_words( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ), 28, '…' );
		if ( is_front_page() || ! $desc ) {
			$desc = 'AGS – Adithya Group of Services, Srikakulam: TTD darshan, train & bus tickets, Aadhaar, PAN, certificates, scheme applications and bill payments. Private online service centre.';
		}
		$title = wp_get_document_title();
		$url   = get_permalink( $post );
		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $desc ) );
		printf( '<meta property="og:type" content="website"><meta property="og:locale" content="en_IN"><meta property="og:site_name" content="AGS – Adithya Group of Services"><meta property="og:title" content="%1$s"><meta property="og:description" content="%2$s"><meta property="og:url" content="%3$s"><meta name="twitter:card" content="summary">' . "\n", esc_attr( $title ), esc_attr( $desc ), esc_url( $url ) );
		echo '<link rel="canonical" href="' . esc_url( $url ) . '">' . "\n";
	}

	public static function schema() {
		if ( '1' !== ags_kit_info( 'schema' ) ) {
			return;
		}
		$home = home_url( '/' );
		$id   = $home . '#ags-business';
		if ( is_front_page() || is_page( array( 'contact', 'about' ) ) ) {
			$catalog = array();
			foreach ( AGS_Kit_Catalogue::departments() as $slug => $d ) {
				$catalog[] = array(
					'@type'       => 'Offer',
					'itemOffered' => array(
						'@type'      => 'Service',
						'name'       => $d[2] . ' services',
						'alternateName' => $d[3],
						'url'        => add_query_arg( 'service', $slug, home_url( '/request/' ) ),
						'areaServed' => ags_kit_info( 'area' ),
					),
				);
			}
			$biz = array(
				'@context'           => 'https://schema.org',
				'@type'              => 'LocalBusiness',
				'@id'                => $id,
				'name'               => ags_kit_info( 'business_name' ),
				'alternateName'      => array( 'AGS', 'ఆదిత్య గ్రూప్ ఆఫ్ సర్వీసెస్' ),
				'description'        => 'Private online service centre in Srikakulam: TTD and temple bookings, train, bus and flight tickets, Aadhaar and PAN help, certificates, government scheme applications, bill payments. Not a government office.',
				'url'                => $home,
				'priceRange'         => '₹',
				'areaServed'         => array( '@type' => 'AdministrativeArea', 'name' => ags_kit_info( 'area' ) ),
				'address'            => array_filter(
					array(
						'@type'           => 'PostalAddress',
						'addressLocality' => ags_kit_info( 'city' ),
						'addressRegion'   => 'Andhra Pradesh',
						'postalCode'      => ags_kit_info( 'pincode' ),
						'addressCountry'  => 'IN',
					)
				),
				'knowsLanguage'      => array( 'te', 'en', 'hi' ),
				'hasOfferCatalog'    => array( '@type' => 'OfferCatalog', 'name' => 'AGS services', 'itemListElement' => $catalog ),
				'parentOrganization' => array( '@type' => 'Organization', 'name' => 'ABD Innovations' ),
			);
			foreach ( array( 'telephone' => 'phone', 'email' => 'email' ) as $prop => $key ) {
				if ( ags_kit_info( $key ) ) {
					$biz[ $prop ] = ags_kit_info( $key );
				}
			}
			$biz['openingHoursSpecification'] = array(
				'@type'     => 'OpeningHoursSpecification',
				'dayOfWeek' => array( 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday' ),
				'opens'     => '09:00',
				'closes'    => '20:00',
			);
			echo '<script type="application/ld+json">' . wp_json_encode( $biz, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
		}
		if ( is_front_page() || is_page( 'how-it-works' ) ) {
			$faq = array();
			foreach ( AGS_Kit_Pages::faqs() as $qa ) {
				$faq[] = array( '@type' => 'Question', 'name' => $qa[0], 'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $qa[1] ) );
			}
			echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => $faq ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) . '</script>' . "\n";
		}
	}
}
