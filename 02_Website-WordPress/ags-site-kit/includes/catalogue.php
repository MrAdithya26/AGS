<?php
/**
 * AGS online-services catalogue – same departments as the Sheet CRM v4 (Voter ID left out of the
 * public site on purpose). Seeds the AGS Core "ags_service" taxonomy and renders [ags_departments].
 *
 * @package ags-site-kit
 */

defined( 'ABSPATH' ) || exit;

class AGS_Kit_Catalogue {

	public static function groups() {
		return array(
			'travel'  => array( 'Pilgrimage & Travel', 'తీర్థయాత్ర & ప్రయాణం' ),
			'ids'     => array( 'ID & Documents', 'గుర్తింపు & పత్రాలు' ),
			'welfare' => array( 'Welfare & Schemes', 'సంక్షేమం & పథకాలు' ),
			'work'    => array( 'Work & Study', 'ఉద్యోగం & చదువు' ),
			'money'   => array( 'Business, Money & Vehicle', 'వ్యాపారం, డబ్బు & వాహనం' ),
			'counter' => array( 'Counter Services', 'కౌంటర్ సేవలు' ),
		);
	}

	/**
	 * slug => [ group, icon, English name, Telugu name, [ services ] ]
	 */
	public static function departments() {
		return array(
			'ttd'          => array( 'travel', '🛕', 'TTD', 'టీటీడీ', array( 'Darshan booking', 'Seva booking', 'Accommodation booking', 'Srivari Seva registration help' ) ),
			'temples'      => array( 'travel', '🪔', 'Temples', 'దేవాలయాలు', array( 'Darshan / seva booking (other temples)', 'Accommodation at temples' ) ),
			'train'        => array( 'travel', '🚆', 'Train', 'రైలు', array( 'Train ticket booking', 'Tatkal booking', 'Cancellation & refund help', 'PNR status' ) ),
			'bus'          => array( 'travel', '🚌', 'Bus', 'బస్సు', array( 'APSRTC ticket', 'TGSRTC ticket', 'Private bus ticket' ) ),
			'flight'       => array( 'travel', '✈️', 'Flight', 'విమానం', array( 'Domestic flight ticket', 'Web check-in help' ) ),
			'hotels'       => array( 'travel', '🏨', 'Hotels & Stays', 'హోటళ్లు & వసతి', array( 'Hotel booking', 'Room / lodge booking' ) ),
			'aadhaar'      => array( 'ids', '🆔', 'Aadhaar', 'ఆధార్', array( 'Download e-Aadhaar', 'Online document / address update', 'Aadhaar centre appointment', 'PVC card order' ) ),
			'pan'          => array( 'ids', '💳', 'PAN', 'పాన్', array( 'New PAN application', 'PAN correction', 'PAN–Aadhaar link', 'e-PAN download' ) ),
			'passport'     => array( 'ids', '🛂', 'Passport', 'పాస్‌పోర్ట్', array( 'New passport application', 'Passport renewal', 'Appointment booking', 'Police clearance certificate' ) ),
			'certificates' => array( 'ids', '📜', 'Certificates', 'సర్టిఫికెట్లు', array( 'Income certificate', 'Caste certificate', 'Residence certificate', 'Birth / death certificate', 'Family member certificate' ) ),
			'ration'       => array( 'welfare', '🍚', 'Ration & Pension', 'రేషన్ & పెన్షన్', array( 'Ration card application / status', 'Pension application / status' ) ),
			'schemes'      => array( 'welfare', '🌾', 'Govt Schemes', 'ప్రభుత్వ పథకాలు', array( 'Scheme eligibility check', 'Scheme application help', 'Application status' ) ),
			'farmers'      => array( 'welfare', '🌱', 'Farmers', 'రైతులు', array( 'PM-KISAN status / eKYC', 'Crop insurance help', 'Land record copies' ) ),
			'health'       => array( 'welfare', '🩺', 'Health', 'ఆరోగ్యం', array( 'Ayushman Bharat card', 'ABHA health ID', 'Hospital appointment booking' ) ),
			'exams'        => array( 'work', '🎓', 'Exams & Jobs', 'పరీక్షలు & ఉద్యోగాలు', array( 'Job application form', 'Exam fee payment', 'Hall ticket download', 'Results' ) ),
			'education'    => array( 'work', '📚', 'Education', 'విద్య', array( 'Scholarship application', 'Admission forms', 'Online certificate requests' ) ),
			'pf'           => array( 'work', '👷', 'PF & Employment', 'పీఎఫ్ & ఉపాధి', array( 'UAN activation', 'PF claim help', 'e-Shram card', 'Employment registration' ) ),
			'tax'          => array( 'money', '🧾', 'Tax & Business', 'పన్ను & వ్యాపారం', array( 'Income tax return filing help', 'GST registration help', 'Udyam registration', 'FSSAI registration help' ) ),
			'insurance'    => array( 'money', '🛡️', 'Insurance', 'బీమా', array( 'Vehicle insurance', 'Health insurance', 'PMJJBY / PMSBY help' ) ),
			'banking'      => array( 'money', '🏦', 'Banking', 'బ్యాంకింగ్', array( 'Cash withdrawal (AEPS)', 'Money transfer', 'Account opening help' ) ),
			'bills'        => array( 'money', '💡', 'Bill Payments', 'బిల్లు చెల్లింపులు', array( 'Electricity bill', 'Mobile / DTH recharge', 'Water / gas bill', 'FASTag recharge' ) ),
			'rto'          => array( 'money', '🚗', 'Transport (RTO)', 'రవాణా (ఆర్‌టీఓ)', array( 'Learner licence slot', 'Driving licence renewal', 'Vehicle registration services', 'Challan payment' ) ),
			'land'         => array( 'money', '🏡', 'Land & Property', 'భూమి & ఆస్తి', array( 'Encumbrance certificate (EC)', 'Land record copies', 'Registration slot booking' ) ),
			'counter'      => array( 'counter', '🖨️', 'Print, Scan & Xerox', 'ప్రింట్, స్కాన్ & జిరాక్స్', array( 'Print', 'Scan', 'Xerox', 'Lamination', 'Passport photo' ) ),
			'other'        => array( 'counter', '📌', 'Other online work', 'ఇతర ఆన్‌లైన్ పనులు', array( 'Any other online work' ) ),
		);
	}

	/** Old AGS Core 1.0 home-service categories (removed only when nothing uses them). */
	public static function old_parents() {
		return array( 'Home Services', 'Health', 'Shops and Food', 'Education', 'Government Help', 'Tech Services', 'Public Places' );
	}

	/**
	 * Add departments + services to the AGS Core taxonomy. Returns a list of messages.
	 */
	public static function seed( $remove_old = true ) {
		$log = array();
		if ( ! taxonomy_exists( 'ags_service' ) ) {
			return array( '⚠️ AGS Core is not active – services were not added. Activate AGS Core, then run setup again.' );
		}
		if ( $remove_old ) {
			$removed = 0;
			foreach ( self::old_parents() as $name ) {
				$parent = get_term_by( 'name', $name, 'ags_service' );
				if ( ! $parent || isset( self::departments()[ $parent->slug ] ) ) {
					continue;
				}
				$kids = get_terms( array( 'taxonomy' => 'ags_service', 'parent' => $parent->term_id, 'hide_empty' => false ) );
				$used = (int) $parent->count;
				foreach ( (array) $kids as $k ) {
					$used += (int) $k->count;
				}
				if ( $used > 0 ) {
					$log[] = "Kept old category “{$name}” because requests use it.";
					continue;
				}
				foreach ( (array) $kids as $k ) {
					wp_delete_term( $k->term_id, 'ags_service' );
				}
				wp_delete_term( $parent->term_id, 'ags_service' );
				++$removed;
			}
			// Old children left under a department we reuse (e.g. "Health", "Education").
			foreach ( self::departments() as $slug => $d ) {
				$parent = get_term_by( 'slug', $slug, 'ags_service' );
				if ( ! $parent ) {
					continue;
				}
				$keep = array_map( fn( $s ) => $slug . '-' . sanitize_title( $s ), $d[4] );
				foreach ( (array) get_terms( array( 'taxonomy' => 'ags_service', 'parent' => $parent->term_id, 'hide_empty' => false ) ) as $k ) {
					if ( ! in_array( $k->slug, $keep, true ) && 0 === (int) $k->count ) {
						wp_delete_term( $k->term_id, 'ags_service' );
						++$removed;
					}
				}
			}
			$log[] = "Removed {$removed} unused old home-service categories/services.";
		}
		$added = 0;
		$order = 0;
		foreach ( self::departments() as $slug => $d ) {
			$parent = get_term_by( 'slug', $slug, 'ags_service' );
			if ( ! $parent ) {
				$r = wp_insert_term( $d[2], 'ags_service', array( 'slug' => $slug, 'description' => $d[3] ) );
				if ( is_wp_error( $r ) ) {
					$log[] = 'Could not add ' . $d[2] . ': ' . $r->get_error_message();
					continue;
				}
				$parent_id = (int) $r['term_id'];
				++$added;
			} else {
				$parent_id = (int) $parent->term_id;
			}
			update_term_meta( $parent_id, 'ags_icon', $d[1] );
			update_term_meta( $parent_id, 'ags_te', $d[3] );
			update_term_meta( $parent_id, 'ags_group', $d[0] );
			update_term_meta( $parent_id, 'ags_order', ++$order );
			foreach ( $d[4] as $service ) {
				$child_slug = $slug . '-' . sanitize_title( $service );
				if ( ! get_term_by( 'slug', $child_slug, 'ags_service' ) ) {
					$r = wp_insert_term( $service, 'ags_service', array( 'slug' => $child_slug, 'parent' => $parent_id ) );
					if ( ! is_wp_error( $r ) ) {
						++$added;
					}
				}
			}
		}
		$log[] = "Added {$added} departments/services (existing ones were kept).";
		return $log;
	}

	/**
	 * [ags_departments group="travel" link="request"] – department cards grouped by section.
	 */
	public static function shortcode( $atts ) {
		$atts   = shortcode_atts( array( 'group' => '', 'compact' => '' ), $atts );
		$out    = '<div class="ags-depts">';
		$groups = self::groups();
		foreach ( $groups as $gkey => $g ) {
			if ( $atts['group'] && $atts['group'] !== $gkey ) {
				continue;
			}
			$cards = '';
			foreach ( self::departments() as $slug => $d ) {
				if ( $d[0] !== $gkey ) {
					continue;
				}
				$url    = add_query_arg( 'service', $slug, home_url( '/request/' ) );
				$cards .= '<a class="ags-dept" href="' . esc_url( $url ) . '">'
					. '<span class="ags-dept__icon" aria-hidden="true">' . esc_html( $d[1] ) . '</span>'
					. '<span class="ags-dept__name">' . esc_html( $d[2] ) . '</span>'
					. '<span class="ags-dept__te" lang="te">' . esc_html( $d[3] ) . '</span>'
					. ( $atts['compact'] ? '' : '<span class="ags-dept__go">Request →</span>' )
					. '</a>';
			}
			$out .= '<section class="ags-depts__group"><h3>' . esc_html( $g[0] ) . ' <span class="te" lang="te">· ' . esc_html( $g[1] ) . '</span></h3><div class="ags-depts__grid">' . $cards . '</div></section>';
		}
		return $out . '</div>';
	}
}
