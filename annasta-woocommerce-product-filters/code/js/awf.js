/* annasta Filters for WooCommerce */

var a_w_f = typeof( a_w_f ) === 'undefined' ? {} : a_w_f;
a_w_f.pretty_scrollbars = [];
a_w_f.daterangepickers = {};

var awf_data = typeof( awf_data ) === 'undefined' ? { query: {} } : awf_data;

jQuery( document ).ready( function( $ ){
	'use strict';

	if( ! ( 'preset_wrappers' in a_w_f ) ) {
		a_w_f.preset_wrappers = $( '.awf-preset-wrapper' );
	}

	a_w_f.awf_nonce_refresh_queue = [];
	a_w_f.awf_nonce_refresh_in_progress = false;

	a_w_f.refresh_nonce = function( callback ) {
		a_w_f.awf_nonce_refresh_queue.push( callback );
		if( a_w_f.awf_nonce_refresh_in_progress ) { return; }

		a_w_f.awf_nonce_refresh_in_progress = true;

		$.get( awf_data.ajax_url, { action: 'awf_get_nonce', awf_front: 1 }, function( nonce ) {
			awf_data.nonce = $.trim( nonce );
			a_w_f.awf_nonce_refresh_in_progress = false;
			var pending = a_w_f.awf_nonce_refresh_queue.splice( 0 );
			$.each( pending, function( i, fn ) { fn(); } );
		} );
	};

	a_w_f.set_filter_events = function( $filter ) {

		var $preset_wrapper = $filter.closest( '.awf-preset-wrapper' );
		var $filter_container = $filter.closest( '.awf-filter-container' );

		if( 'premium' in a_w_f ) { a_w_f.set_premium_filter_events( $filter_container, $filter ); }

		if( $preset_wrapper.hasClass( 'awf-url' ) && ( $filter.is(':checkbox') || $filter.is(':radio') ) ) {
			if( $filter.hasClass( 'awf-button-filter' ) ) {
				$filter.on( 'click', function( e ) {
					e.stopPropagation();
				});

				$filter.closest( 'a' ).on( 'click', function( e ) {
					e.preventDefault();
					$filter.trigger( 'click' );
				});

			} else {
				$filter.on( 'click', function() {

					if( $preset_wrapper.hasClass( 'awf-left-popup-sidebar-mode' ) ) {
						a_w_f.close_togglable_preset();
					}
					$( 'body' ).block( { message: $( '<div class="awf-loader"></div>' ), blockMsgClass: 'blockMsg awf-blockMsg' } );

					if( 'pre_button_query' in awf_data ) {
						awf_data.page_reload = true;
					} else {
						window.location.href = $( this ).closest( 'a' ).attr( 'href' );
					}

				});
			}
		}

		if( $filter_container.hasClass( 'awf-active' ) ) {
			if( $filter_container.closest( 'ul.awf-children-container' ).first().hasClass( 'awf-collapsed' ) ) {
				$filter_container.parents( 'ul.awf-children-container' ).removeClass( 'awf-collapsed' ).prev( 'li.awf-parent-container' ).removeClass( 'awf-collapsed-on' );
			}
			$filter_container.removeClass( 'awf-collapsed-on' ).next( 'ul.awf-children-container' ).removeClass( 'awf-collapsed' );
		}

		if( $filter_container.hasClass( 'awf-product-search-container' ) ) {
			var $clear_btn = $filter.siblings( '.awf-clear-search-btn' ).first();

			$filter.on( 'keydown', function( e ) {
				if( e.keyCode === 13 ) {
					e.preventDefault();

					if( $filter.hasClass( 'awf-submit-on-change') ) {
						$filter.removeClass( 'awf-cancel-product-search-update' ).trigger( 'change' );
						$clear_btn.trigger( 'focus' );
						$( '#' + $filter.attr( 'id' ) + '-autocomplete-container' ).first().addClass( 'awf-collapsed' );

					} else if( $filter.hasClass( 'awf-button-filter' ) ) {
						$filter.closest( '.awf-filter-wrapper' ).find( '.awf-apply-filter-btn, .awf-submit-btn' ).first().trigger( 'focus' );

					} else {
						$filter.addClass( 'awf-cancel-product-search-update' );
						$clear_btn.trigger( 'focus' );
					}

				} else if( e.keyCode === 9 ) {

					$filter.addClass( 'awf-cancel-product-search-update' );

					if( ! e.shiftKey ) {
						e.preventDefault();
						$clear_btn.trigger( 'focus' );
					}
				}
			} )
			.on( 'blur', function( e ) {
				if( ! $( e.relatedTarget ).is( $clear_btn ) ) {
					$filter.removeClass( 'awf-cancel-product-search-update' ).trigger( 'change' );
				}
			})
			;

			$clear_btn
				.on( 'click', function() {
					$( '.awf-product-search-autocomplete-container' ).empty();
					$filter.removeClass( 'awf-cancel-product-search-update' ).val( '' ).trigger( 'change' ).trigger( 'focus' );
				})
				.on( 'keydown', function( e ) {
					if( e.keyCode === 13 || e.keyCode === 32 ) {
						e.preventDefault();

						$( '.awf-product-search-autocomplete-container' ).empty();
						$filter.addClass( 'awf-cancel-product-search-update' ).val( '' ).trigger( 'focus' );
					}
				})
				.on( 'blur', function( e ) {
					if( ! $( e.relatedTarget ).is( $filter ) ) {
						$filter.removeClass( 'awf-cancel-product-search-update' ).trigger( 'change' );
					}
				});
			;

			if( $filter_container.hasClass( 'awf-search-autocomplete' ) ) {
				var $autocomplete = $( '#' + $filter.attr( 'id' ) + '-autocomplete-container' ).first();

				$filter.on( 'focusin', function() {
					$autocomplete.removeClass( 'awf-collapsed' );
				});

				$filter.on( 'focusout', function( e ) {
					if( 0 === $autocomplete.has( $( e.relatedTarget ) ).length && ! $( e.relatedTarget ).is( $clear_btn ) ) {
						$autocomplete.addClass( 'awf-collapsed' );
					}
				});

				$autocomplete.on( 'focusout', function( e ) {
					if( 0 === $autocomplete.has( $( e.relatedTarget ) ).length && ! $( e.relatedTarget ).is( $filter ) && ! $( e.relatedTarget ).is( $clear_btn ) ) {
						$autocomplete.addClass( 'awf-collapsed' );
						$filter.removeClass( 'awf-cancel-product-search-update' ).trigger( 'change' );
					}
				});

				$clear_btn.on( 'focusout', function( e ) { 
					if( 0 === $autocomplete.has( $( e.relatedTarget ) ).length && ! $( e.relatedTarget ).is( $filter ) ) {
						$autocomplete.addClass( 'awf-collapsed' );
					}
				});

				a_w_f.autocomplete_cid = 0;
				var debounce_autocomplete = null;

				$filter.on( 'input', function() {
					var cid = a_w_f.autocomplete_cid = ++a_w_f.autocomplete_cid;
					clearTimeout( debounce_autocomplete );

					debounce_autocomplete = setTimeout( function() {
						if( cid === a_w_f.autocomplete_cid ) {
							a_w_f.get_search_autocomplete_products( $filter_container, $filter, $autocomplete );
						}
					}, 400);
				} );

				$filter.on( 'change', function() {

					setTimeout( function() {
						if( $autocomplete.has( document.activeElement ).length === 0 ) {

							var old_value = ( $filter.attr( 'data-taxonomy' ) in awf_data.query ) ? awf_data.query[$filter.attr( 'data-taxonomy' )] : '';

							if( $filter.val() !== old_value ) {

								if( ! $filter.hasClass( 'awf-cancel-product-search-update' ) ) {
									a_w_f.product_search_onchange( $filter );
									if( ( ! $preset_wrapper.hasClass( 'awf-button' ) && ! $filter.hasClass( 'awf-button-filter' ) ) || $filter.hasClass( 'awf-submit-on-change') ) {
										a_w_f.apply_filter( true, $preset_wrapper );
									}
								}

								$filter.removeClass( 'awf-cancel-product-search-update' );
							}
						}
					}, 100 );
				});

			} else {

				$filter.on( 'change', function( e ) {
					var old_value = ( $filter.attr( 'data-taxonomy' ) in awf_data.query ) ? awf_data.query[$filter.attr( 'data-taxonomy' )] : '';

					if( $filter.val() !== old_value ) {
						setTimeout( function() {
							if( ! $filter.hasClass( 'awf-cancel-product-search-update' ) ) {
								a_w_f.product_search_onchange( $filter );
								if( ( ! $preset_wrapper.hasClass( 'awf-button' ) && ! $filter.hasClass( 'awf-button-filter' ) ) || $filter.hasClass( 'awf-submit-on-change') ) {
									a_w_f.apply_filter( true, $preset_wrapper );
								}
							}

							$filter.removeClass( 'awf-cancel-product-search-update' );
						}, 100 );
					}
				});
			}

		} else if( $filter_container.hasClass( 'awf-daterangepicker-container' ) ) {

			a_w_f.setup_daterangepicker( $filter, $filter_container, $preset_wrapper );

		} else {

			/* No jQuery solution https://github.com/jquery/jquery/issues/2871*/
			$filter.siblings('label').each( function() {
				this.addEventListener( 'touchstart', function() { $filter_container.addClass( 'awf-hover-off' ); }, { passive: true } );
			} );

			$filter.on( 'click', function() {
				a_w_f.filter_onclick( $filter );
				a_w_f.update_hide_active_parents( $filter.closest( '.awf-filter-wrapper' ) );
				a_w_f.keep_hidden_term_focus( $filter );
				a_w_f.update_filter_submit_btn( $filter.closest( '.awf-filter-wrapper' ) );

				if( $filter.is( '[data-archive-permalink]' ) ) {
					awf_data.filters_url = $filter.attr( 'data-archive-permalink' );
					awf_data.archive_page_switch = 'archive switch unavailable';
				}
			});

			if( ! $preset_wrapper.hasClass( 'awf-button' ) && ! $filter.hasClass( 'awf-button-filter' ) ) {
				$filter.on( 'click', function() { a_w_f.apply_filter( $filter, $preset_wrapper ); });
			}
		}
	};

	a_w_f.product_search_onchange = function( $searchbox ) {

		if( $searchbox.hasClass( 'awf-button-filter' ) && ! ( 'pre_button_query' in awf_data ) ) {
			awf_data.pre_button_query = $.extend( true, {}, awf_data.query );
		}

		$( '.awf-product-search-container .awf-filter' ).each( function( i, el ) {

			var $container = $( el ).closest( '.awf-filter-container' );

			if( 0 === $( $searchbox ).val().length ) { $container.removeClass( 'awf-active' ); }
			else { $container.addClass( 'awf-active' ); }

			if( el === $searchbox[0] ) { a_w_f.update_query( $searchbox, $container, true ); }
			else { $( el ).val( $( $searchbox ).val() ); }

		});
	};

	a_w_f.get_search_autocomplete_products = function( $filter_container, $filter, $autocomplete, retried ) {

		var $autocompletes = $( '.awf-product-search-autocomplete-container' );
		var request_i = a_w_f.autocomplete_cid;

		if( $autocomplete.attr( 'data-after' ) < $filter.val().length ) {
			$filter_container.addClass( 'awf-autocomplete-searching' );

			var data = {
				action: 'awf',
				awf_action: 'get_search_autocomplete',
				awf_front: 1,
				awf_nonce: awf_data.nonce,
				awf_filter: $filter.closest( '.awf-filter-wrapper' ).first().attr( 'id' ),
				awf_ajax_extras: ( 'ajax_extras' in awf_data ) ? awf_data.ajax_extras : ''
			};

			if( 'sc_page' in awf_data ) { data.awf_sc_page = awf_data.sc_page; }
			else if( 'archive_page' in awf_data ) { data.awf_archive_page = awf_data.archive_page; }

			data.awf_query = $.extend( true, {}, awf_data.query );
			data.awf_query[$filter.attr('data-taxonomy')] = $filter.val();

			$.ajax({
				type:     "get",
				url:      awf_data.ajax_url,
				dataType: "html",
				data:     data,
				success:  function( response ) {

					if( request_i !== a_w_f.autocomplete_cid ) { return; }

					if( '-1' === response ) {
						if( ! retried ) {
							a_w_f.refresh_nonce( function() {
								a_w_f.get_search_autocomplete_products( $filter_container, $filter, $autocomplete, true );
							});
						}
						$filter_container.removeClass( 'awf-autocomplete-searching' );
						return;
					}

					if( response ) {
						var $response = $( response );
						if( $response.hasClass( 'woocommerce' ) ) {
							$response.removeClass().addClass( 'awf-ac-container' ).find( awf_data.products_container ).removeClass().addClass( 'awf-ac-products-container' );
							$response.find( 'a' ).attr( 'tabindex', '-1' );
							$autocompletes.empty().append( $response );
						}

						$filter_container.removeClass( 'awf-autocomplete-searching' );

						if( $autocompletes.hasClass( 'awf-pretty-scrollbars' ) ) {
							$.each( a_w_f.pretty_scrollbars, function( i, ps ) {
								$autocompletes.each( function() {
									if( ps.element === this ) {
										ps.update();
										return false;
									}
								});
							});
						}
					}
				},
				error: function( response ) { console.log( response ); }
			});

		} else {
			$filter_container.removeClass( 'awf-autocomplete-searching' );
			$autocompletes.empty();
		}
	};

	a_w_f.setup_daterangepicker = function( $filter, $filter_container, $preset_wrapper ) {

			if( 'undefined' !== typeof daterangepicker && 'undefined' !== typeof moment ) {
				var $daterangepicker = $filter_container.find( '.awf-daterangepicker' );
				var daterangepicker_options = {
					'showDropdowns': true,
					'isUTC': true,
					locale: { cancelLabel: $daterangepicker.attr( 'data-clear-btn-label' ) }
				};

				if( $daterangepicker.hasClass( 'awf-single-daterangepicker' ) ) {
					daterangepicker_options.singleDatePicker = true;
				}

				if( $daterangepicker.hasClass( 'awf-timepicker' ) ) {
					daterangepicker_options.timePicker = true;
					daterangepicker_options.timePicker24Hour = true;
					daterangepicker_options.locale.format = 'DD/MM/YY HH:mm';
					$daterangepicker.addClass( '' );

				} else {
					daterangepicker_options.locale.format = 'DD/MM/YYYY';
				}

				if( 0 < $filter.val().length ) {
					var values = $filter.val().split( ',' );
					$.each( values, function( i, el ) {
						if( 0 === i ) {
							daterangepicker_options.startDate = moment.unix( el ).utc().format( daterangepicker_options.locale.format );
						} else if( 1 === i ) {
							daterangepicker_options.endDate = moment.unix( el ).utc().format( daterangepicker_options.locale.format );
						}
					});
				}

				if( 'filter_daterangepicker_options' in a_w_f ) {
					daterangepicker_options = a_w_f.filter_daterangepicker_options( $daterangepicker, daterangepicker_options );
				}

				$daterangepicker.daterangepicker( daterangepicker_options, function( start, end ) {

					if( $daterangepicker.hasClass( 'awf-single-daterangepicker' ) ) {
						if( 'timePicker' in daterangepicker_options ) {
							$filter.val( start.utc( true ).unix() );
						} else { $filter.val( start.utc( true ).startOf( 'date' ).unix() ); }

					} else {
						if( 'timePicker' in daterangepicker_options ) {
							$filter.val( start.utc( true ).unix() + ',' + end.utc( true ).unix() );
						} else { $filter.val( start.utc( true ).startOf( 'date' ).unix() + ',' + end.utc( true ).startOf( 'date' ).unix() ); }
					}
				});

				a_w_f.daterangepickers[$daterangepicker.attr( 'id' )] = $daterangepicker;

				$daterangepicker.on( 'apply.daterangepicker', function( event, picker ) {
					a_w_f.daterangepicker_update_values( $daterangepicker, $filter, $filter_container );
					if( ! $preset_wrapper.hasClass( 'awf-button' ) ) { a_w_f.apply_filter( true, $preset_wrapper ); }
				});
				$daterangepicker.on( 'cancel.daterangepicker', function() {
					$filter.val( '' );
					a_w_f.daterangepicker_update_values( $daterangepicker, $filter, $filter_container );
					if( ! $preset_wrapper.hasClass( 'awf-button' ) ) { a_w_f.apply_filter( true, $preset_wrapper ); }
				});
				$daterangepicker.on( 'hide.daterangepicker', function() {
					if( 0 === $filter.val().length ) { $daterangepicker.val( '' ); }
				});

				if( 0 === $filter.val().length ) { $daterangepicker.val( '' ); }
			}
	};

	/**
	 * "Hide active items": the active terms of the given containers that are hidden, with their hierarchical branches
	 *
	 * @since 1.8.5
	 */
	a_w_f.get_hidden_active_terms = function( $containers ) {
		var $active = $containers.filter( '.awf-active' ).not( '.awf-hide-active-excluded:not(.awf-no-available-children)' );

		return $active.add( $active.next( 'ul.awf-children-container' ).find( '.awf-filter-container' ) );
	};

	/**
	 * "Exclude hierarchical parents with available children": marks the excluded parents (awf-hide-active-excluded)
	 * that have no children available for filtering with the awf-no-available-children class, so that they get hidden
	 * like the other active terms
	 *
	 * The children availability comes from a_w_f.get_unavailable_terms(). The parents are checked in reverse document
	 * order, so that the nested ones are marked first. Called on page load, after term clicks and before the
	 * awf_after_counts_update event, whose handlers rely on these marks.
	 *
	 * @since 1.8.5
	 * @param {jQuery} $filter_wrappers Filter wrappers (.awf-filter-wrapper); only those with "Hide active items" are processed
	 */
	a_w_f.update_hide_active_parents = function( $filter_wrappers ) {
		$filter_wrappers.filter( '.awf-hide-active-terms' ).each( function( i, filter_wrapper ) {
			var $fw = $( filter_wrapper );
			var $parents = $fw.find( '.awf-filter-container.awf-hide-active-excluded' );

			$( $parents.get().reverse() ).each( function( ii, parent ) {
				var $p = $( parent );
				var $children = $p.next( 'ul.awf-children-container' ).find( '.awf-filter-container' );

				$p.toggleClass( 'awf-no-available-children', $children.length === $children.filter( a_w_f.get_unavailable_terms( $fw ) ).length );
			} );
		} );
	};

	/**
	 * Terms of a filter hidden from selection (the premium version adds the hidden empty items and the active terms limitation mode)
	 *
	 * @since 1.8.5
	 */
	if( ! ( 'get_unavailable_terms' in a_w_f ) ) {
		a_w_f.get_unavailable_terms = function( $filter_wrapper ) {
			if( ! $filter_wrapper.hasClass( 'awf-hide-active-terms' ) ) { return $(); }

			return a_w_f.get_hidden_active_terms( $filter_wrapper.find( '.awf-filter-container' ) );
		};
	}

	/**
	 * "Hide active items": move the focus of a term that got hidden on selection inside its filter, so that the dropdowns don't auto-collapse
	 *
	 * @since 1.8.5
	 */
	a_w_f.keep_hidden_term_focus = function( $filter ) {
		var $container = $filter.closest( '.awf-filter-container' );
		var $wrapper = $container.closest( '.awf-filter-wrapper.awf-hide-active-terms' );

		if( 0 === $wrapper.length || $container.is( ':visible' ) ) { return; }

		var $target = $wrapper.find( '.awf-filter-container label' ).filter( ':visible' ).first();
		if( 0 === $target.length ) { $target = $wrapper.find( '.awf-apply-filter-btn, .awf-submit-btn' ).filter( ':visible' ).first(); }
		if( 0 === $target.length ) { $target = $wrapper.find( '.awf-filter-title-container[tabindex]' ).first(); }

		$target.trigger( 'focus' );
	};

	/**
	 * Hide the submit buttons of the button-submitted filters without options to select, unless they have changes to submit
	 *
	 * @since 1.8.5
	 */
	a_w_f.update_filter_submit_btn = function( $filter_wrappers ) {
		$filter_wrappers.filter( '.awf-button-filter.awf-single, .awf-button-filter.awf-multi' ).each( function( i, filter_wrapper ) {
			var $fw = $( filter_wrapper );
			var taxonomy = $fw.attr( 'data-taxonomy' );
			var pending = ( 'pre_button_query' in awf_data ) && JSON.stringify( awf_data.pre_button_query[taxonomy] ) !== JSON.stringify( awf_data.query[taxonomy] );

			$fw.toggleClass( 'awf-submit-btn-hidden', ! pending && $fw.find( '.awf-filter-container' ).length === a_w_f.get_unavailable_terms( $fw ).length );
		} );
	};

	a_w_f.filter_onclick = function( $filter ) {
		var $container = $filter.closest( '.awf-filter-container' );
		var taxonomy = $filter.attr( 'data-taxonomy' );
		var $filter_wrappers =  $( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"]' );

		if( $filter.hasClass( 'awf-button-filter' ) && ! ( 'pre_button_query' in awf_data ) ) {
			awf_data.pre_button_query = $.extend( true, {}, awf_data.query );
		}

		if( $container.hasClass( 'awf-active' ) ) {

			if( $container.hasClass( 'awf-block-deselection' ) && -1 === awf_data.query[taxonomy].toString().indexOf( ',' ) ) {
				$filter.prop( 'checked', true );
				return;
			}

			if( $filter.is( ':radio' ) ) {

				if( $container.hasClass( 'awf-range-filter-container' ) ) {
					var $slider = $filter_wrappers.find( '.awf-style-range-slider .awf-filter-container' ).first();
					if( $slider.length > 0 ) {
						a_w_f.reset_filter_value( $filter, $slider );
						return;
					}

					$filter_wrappers.filter( '.awf-range' ).find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"][data-next-value="' + $filter.attr( 'data-next-value' ) + '"]' ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' ).closest( '.awf-filter-container' ).removeClass( 'awf-active' );

				} else {
					$filter_wrappers.filter( '.awf-single' ).find( '.awf-filter-container.awf-active' ).removeClass( 'awf-active' ).find( 'input' ).prop( 'checked', false );
					$filter_wrappers.filter( '.awf-multi' ).find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"]' ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' ).closest( '.awf-filter-container' ).removeClass( 'awf-active' );

					var $defaults = $filter_wrappers.find( '.awf-default' );
					if( 0 < $defaults.length ) {
						$filter = $defaults.first();
						$container = $filter.closest( '.awf-filter-container' );
						$defaults.prop( 'checked', true ).siblings( 'label' ).attr( 'aria-selected', 'true' ).closest( '.awf-filter-container' ).addClass( 'awf-active' );
					}
				}

			} else {
				$filter_wrappers.find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"]' ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' ).closest( '.awf-filter-container' ).removeClass( 'awf-active' );
			}

		} else {

			if( $filter.is( ':radio' ) ) {

				var $filter_containers = $filter_wrappers.find( '.awf-filter-container' );
				$filter_containers.removeClass( 'awf-active' ).find( 'input' ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' );

				if( $container.hasClass( 'awf-range-filter-container' ) ) {
					var $slider = $filter_wrappers.find( '.awf-style-range-slider .awf-filter-container' ).first();
					if( $slider.length > 0 ) {
						var min = parseFloat( $filter.val() );
						var max = parseFloat( $filter.attr( 'data-next-value' ) );
						$slider[0].noUiSlider.set( [min, max] );
						a_w_f.range_slider_update_values( $slider[0], [min, max], $slider[0].noUiSlider.options.range.min[0], $slider[0].noUiSlider.options.range.max[0] );

						return;
					}

					$filter_containers.find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"][data-next-value="' + $filter.attr( 'data-next-value' ) + '"]' ).prop( 'checked', true ).siblings( 'label' ).attr( 'aria-selected', 'true' ).closest( '.awf-filter-container' ).addClass( 'awf-active' );

				} else {
					$filter_containers.find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"]' ).prop( 'checked', true ).siblings( 'label' ).attr( 'aria-selected', 'true' ).closest( '.awf-filter-container' ).addClass( 'awf-active' );
				}

			} else {
				$filter_wrappers.filter( '.awf-single' ).find( '.awf-filter-container.awf-active' ).removeClass( 'awf-active' ).find( 'input' ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' );
				$filter_wrappers.find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"]' ).prop( 'checked', true ).siblings( 'label' ).attr( 'aria-selected', 'true' ).closest( '.awf-filter-container' ).addClass( 'awf-active' );
				$filter_wrappers.filter( '.awf-multi' ).find( 'input.awf-filter[value="' + $.escapeSelector( $filter.val() ) + '"]' ).each( function() {
					a_w_f.uncheck_parents_and_children( this );
				});
			}
		}

		if( $filter.hasClass( 'awf-hierarchical-sbs-taxonomy' ) ) { a_w_f.hierarchical_sbs_onclick( $filter, $container, taxonomy ); }

		if( $filter_wrappers.hasClass( 'awf-active-dropdown-title' ) ) {
			a_w_f.set_active_dropdown_title( $filter_wrappers );
		}

		a_w_f.update_query( $filter, $container, true );
	};

	a_w_f.uncheck_parents_and_children = function( checkbox ) {
		$( checkbox ).parents( 'ul' ).prev( 'li.awf-filter-container.awf-active' ).each( function( i, container ) {
			$( container ).removeClass( 'awf-active' ).find( '.awf-filter' ).each( function( ii, filter ) {
				$( filter ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' );
				a_w_f.update_query( $( filter ), $( container ), false );
			});
		});

		$( checkbox ).parents( 'li.awf-filter-container' ).next( 'ul' ).find( '.awf-filter-container.awf-active' ).each( function( i, container ) {
			$( container ).removeClass( 'awf-active' ).find( '.awf-filter' ).each( function( ii, filter ) {
				$( filter ).prop( 'checked', false ).siblings( 'label' ).attr( 'aria-selected', 'false' );
				a_w_f.update_query( $( filter ), $( container ), false );
			});
		});
	};

	a_w_f.reset_filter_value = function( $filter, $container ) {

		if( $container.hasClass( 'awf-product-search-container' ) ) {
			$filter.val( '' );
			a_w_f.product_search_onchange( $filter );

		} else if( $container.hasClass( 'awf-daterangepicker-container' ) ) {
			$filter.val( '' );
			a_w_f.daterangepicker_update_values( $container.find( '.awf-daterangepicker' ), $filter, $container );

		} else if( $container.hasClass( 'awf-range-slider-container' ) ) {
			var range_slider = $container[0];
			var min = range_slider.noUiSlider.options.range.min[0];
			var max = range_slider.noUiSlider.options.range.max[0];
			range_slider.noUiSlider.set( [min, max] );
			a_w_f.range_slider_update_values( range_slider, [min, max], min, max );

		} else if( $filter.hasClass( 'awf-taxonomy-range-value' ) ) {
			if( 'premium' in a_w_f ) { a_w_f.reset_taxonomy_range( $container ); }

		} else {
			a_w_f.filter_onclick( $filter );
		}
	};

	a_w_f.update_query = function( $filter, $container, build_badges ) {
		var taxonomy = $filter.attr( 'data-taxonomy' );
		var values = [];
		var i = -1;

		if( taxonomy in awf_data.query ) {
			if( $filter.is( ':checkbox' ) ) {
				values = awf_data.query[taxonomy].split( ',' );
				i = values.indexOf( $filter.val() );
			}
		}

		if( $container.hasClass( 'awf-active' ) ) {
			if( $filter.hasClass( 'awf-default' ) && ! ( $container.hasClass( 'awf-range-slider-container' ) && 1 === $container.find( '.awf-default' ).length ) ) {
				values = [];

			} else {
				if( i === -1 ) {
					values.push( $filter.val() );
				}
			}

		} else {
			if( values.length > 0 ) {
				if( i > -1 ) { values.splice( i, 1 ); }
			}
		}

		if( values.length > 0 ) {
			values.sort();
			awf_data.query[taxonomy] = values.join( ',' );

			if( $container.hasClass( 'awf-range-filter-container' ) ) {
				awf_data.query[$filter.attr( 'data-max-name' )] = $filter.attr( 'data-next-value' );
			}

		} else {
			if( ( 'archive_page' in awf_data ) && taxonomy === awf_data.archive_page && build_badges ) {
				a_w_f.filter_onclick( $filter );
				return;
			}

			delete awf_data.query[taxonomy];

			if( $container.hasClass( 'awf-range-filter-container' ) ) {
				delete awf_data.query[$filter.attr( 'data-max-name' )];
			}
		}

		if( 'sc_page' in awf_data ) { delete awf_data.query['product-page']; }

		if( build_badges ) {
			if( ( 'premium' in a_w_f ) && ( a_w_f.filter_reset_taxonomies.indexOf( taxonomy ) >= 0 ) ) { a_w_f.adjust_reset_active( taxonomy, $filter ); }
		}
	};

	a_w_f.build_active_badges = function() {
		$( '.awf-active-badge' ).remove();

		$.each( awf_data.query, function( key, values ) {

			var $active_filter_containers = $( '.awf-filter-wrapper[data-taxonomy="' + key + '"] .awf-filter-container.awf-active' );
			if( 0 === $active_filter_containers.length ) { return true; }

			var $filter;
			var $filter_container;

			if( $active_filter_containers.hasClass( 'awf-range-slider-container' ) ) {
				$filter_container = $active_filter_containers.filter( '.awf-range-slider-container' ).first();
				$filter = $filter_container.find( '.awf-filter' ).first();

				if( 0 === $( '.awf-active-badge[data-taxonomy="' + $filter.attr( 'data-taxonomy' ) + '"]' ).first().length ) {
					a_w_f.create_active_badge( $filter_container.find( '.awf-filter[name="' + key + '"]' ).first(), $filter_container );
				}

			} else if( $active_filter_containers.hasClass( 'awf-taxonomy-range-container' ) ) {
				$filter = $active_filter_containers.find( '.awf-filter.awf-taxonomy-range-value' ).first();

				if( 0 === $( '.awf-active-badge[data-taxonomy="' + $filter.attr( 'data-taxonomy' ) + '"]' ).first().length ) {
					a_w_f.create_active_badge( $filter, $filter.closest( '.awf-filter-container' ) );
				}

			} else {

				if( $active_filter_containers.hasClass( 'awf-range-filter-container' ) ) {
					$filter_container = $active_filter_containers.filter( '.awf-range-filter-container' ).first();
					$filter = $filter_container.find( '.awf-filter' ).first();

					if( 0 === $( '.awf-active-badge[data-taxonomy="' + $filter.attr( 'data-taxonomy' ) + '"]' ).length ) {
						a_w_f.create_active_badge( $filter, $filter_container );
					}

				} else if( $active_filter_containers.hasClass( 'awf-product-search-container' ) ) {
					$filter_container = $active_filter_containers.filter( '.awf-product-search-container' ).first();
					a_w_f.create_active_badge( $filter_container.find( '.awf-filter' ).first(), $filter_container );

				} else if( $active_filter_containers.hasClass( 'awf-daterangepicker-container' ) ) {
					$filter_container = $active_filter_containers.filter( '.awf-daterangepicker-container' ).first();
					a_w_f.create_active_badge( $filter_container.find( '.awf-filter' ).first(), $filter_container );

				} else {
					var slugs = values.split( ',' );

					if( ( 'archive_page' in awf_data ) && key === awf_data.archive_page && 1 === slugs.length ) {
						return;
					}

					$.each( slugs, function( i, slug ) {
						$filter = $active_filter_containers.find( '.awf-filter[value="' + $.escapeSelector( slug ) + '"]' ).first();

						if( 0 < $filter.length ) {
							a_w_f.create_active_badge( $filter, $filter.closest( '.awf-filter-container' ) );
						}
					});
				}
			}
		});

		if( 0 < $( '.awf-active-badge' ).first().length ) {
			$( '.awf-reset-btn-container' ).show();
		} else {
			$( '.awf-reset-btn-container' ).hide();
		}

		if( 'premium' in a_w_f ) { a_w_f.adjust_dropdown_options(); }

	};

	a_w_f.create_active_badge = function( $filter, $container ) {

		if( $filter.hasClass( 'awf-default' ) && ! $filter.hasClass( 'awf-range-slider-value' ) ) { return; }

		var label;
		var classes = ['awf-active-badge'];
		var badge_taxonomy = $filter.attr( 'data-taxonomy');
		var preset_wrapper_id = '#' + $filter.closest( '.awf-preset-wrapper' ).attr( 'id' );

		if( $filter.hasClass( 'awf-range-slider-value' ) ) {

			if( 2 === $container.find( '.awf-default').length ) { return; }
			badge_taxonomy = $filter.attr( 'data-taxonomy' );

			var format = wNumb( {
				decimals: $container.attr( 'data-decimals' ),
				mark:     $container.attr( 'data-decimals-separator' ),
				thousand: $container.attr( 'data-thousand-separator' ),
				prefix:   $container.attr( 'data-prefix' ),
				suffix:   $container.attr( 'data-postfix' )
			} );

			label = $container.attr( 'data-label' ) + ' ' + format.to( parseFloat( $container.attr( 'data-min' ) ) ) + ' - ' + format.to( parseFloat( $container.attr( 'data-max' ) ) );

		} else if( $filter.hasClass( 'awf-taxonomy-range-value' ) ) {
			if( 'premium' in a_w_f ) {
				label = a_w_f.create_taxonomy_range_badge( $container );
			}

		} else if( $container.hasClass( 'awf-range-filter-container' ) ) {
			badge_taxonomy = $filter.attr( 'data-taxonomy' );
			label = $filter.siblings( 'label' ).attr( 'data-badge-label' );

		} else if( $container.hasClass( 'awf-product-search-container' ) ) {
			label = $filter.siblings( 'label' ).attr( 'data-badge-label' ) + ' ' + $filter.val();

		} else if( $container.hasClass( 'awf-daterangepicker-container' ) ) {
			label = $filter.attr( 'data-label' ) + ' ' + $filter.siblings( '.awf-daterangepicker' ).first().val();

		} else {
			label = $filter.siblings( 'label' ).attr( 'data-badge-label' );

			if( $container.hasClass( 'awf-block-deselection' ) && ( badge_taxonomy in awf_data.query ) && -1 === awf_data.query[badge_taxonomy].toString().indexOf( ',' ) ) {
				classes.push( 'awf-is-last-active' );
			}
		}

		if( typeof( label ) === 'undefined' ) { label = ''; }

		var $badge = $( '<div>', {
			class: classes.join( ' ' ),
			title: awf_data.i18n.badge_reset_label,
			'data-taxonomy': badge_taxonomy,
			'tabindex': '0',
			'role': 'button',
			'aria-label': label
		}).append( 
			$( '<i class="fas fa-times"></i>' ),
			$( '<span></span>' ).text( label )
		);

		$badge.on( 'click', function() {
			var $badge_filter = $filter;

			a_w_f.reset_filter_value( $badge_filter, $container );

			if( ( 'sbs' in a_w_f ) && ( 0 < $( '.awf-sbs .awf-filter-wrapper[data-taxonomy="' + badge_taxonomy + '"], .awf-sbs .awf-filter-wrapper[data-taxonomy-max="' + badge_taxonomy + '"]' ).first().length ) ) {

				$( '.awf-sbs' ).each( function( i, preset_wrapper ) {
					var $preset_wrapper = $( preset_wrapper );
					var $filter_wrapper = $preset_wrapper.find( '.awf-filter-wrapper[data-taxonomy="' + badge_taxonomy + '"], .awf-sbs .awf-filter-wrapper[data-taxonomy-max="' + badge_taxonomy + '"]' ).first();

					if( 0 < $filter_wrapper.length ) {
						var ii = parseInt( $filter_wrapper.attr( 'data-sbs-i' ) );
						var $reset_next = $preset_wrapper.find( '.awf-sbs-' + (ii + 1) );
						if ( 0 < $reset_next.length ) { a_w_f.reset_filter( $reset_next.attr( 'data-taxonomy' ) ); }

						if( 'redirect_ajax' in awf_data ) {
							a_w_f.update_sbs( $preset_wrapper, ii, false );
						} else {
							if( $preset_wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {
								if( ! preset_wrapper.hasAttribute( 'data-sbs-redirect' ) ) { $preset_wrapper.addClass( 'awf-sbs-redirect' ); }
								a_w_f.update_sbs( $preset_wrapper, ii, ( 0 < $reset_next.length ? false : true ) );

							} else {
								a_w_f.update_sbs( $preset_wrapper, ii, true );
							}
						}
					}
				});

			} else {

				if( a_w_f.force_reload && ( a_w_f.force_reload.indexOf( badge_taxonomy ) >= 0 ) ) { a_w_f.page_reload = true; }
				a_w_f.apply_filter( true, $( preset_wrapper_id ) );
			}
		} );

		$badge.clone( true ).appendTo( $( '.awf-filter-wrapper[data-taxonomy="' + badge_taxonomy + '"] .awf-filters-container' ).siblings( '.awf-active-badges-container' ) );

		if( ! $filter.hasClass( 'awf-no-active-badge' ) ) {
			$badge.clone( true ).appendTo( $( '.awf-preset-wrapper > .awf-active-badges-container' ) );
			$badge.clone( true ).appendTo( $( '.awf-active-badges-container.awf-extra-badges' ) );
			$badge.appendTo( $( '#awf-title-badges-storage' ) );
		}
	};

	/**
	 * Applies the current filters state (awf_data.query) according to the preset type
	 *
	 * - "url" presets: navigation to the filtered URL (with the rewrites, the URL is requested from the server first).
	 *   Checkboxes and radios navigate to their link's href by themselves (see set_filter_events), so for them only the
	 *   other controls update the address bar here: an extra pushState would leave a stray history entry.
	 * - AJAX presets: history state, active badges and address bar update, then the AJAX products update; a full page
	 *   load instead when the filters redirect (redirect_ajax) or a page reload is required.
	 * - Step by step presets: only for the 'sbs' calls of the step by step routine, with its redirection options.
	 *
	 * @param {jQuery|boolean|string} $filter The filter input that changed, true to apply the current state, or 'sbs' (step by step presets)
	 * @param {jQuery} $preset_wrapper The preset wrapper (.awf-preset-wrapper) the change belongs to
	 */
	a_w_f.apply_filter = function( $filter, $preset_wrapper ) {

		if( $preset_wrapper.hasClass( 'awf-url' ) ) {

			if( ( $filter instanceof jQuery ) && ! awf_data.page_reload ) {
				if( ! ( $filter.is( ':checkbox' ) || $filter.is( ':radio' ) ) ) { a_w_f.update_url(); }

			} else {
				if( $preset_wrapper.hasClass( 'awf-left-popup-sidebar-mode' ) ) {
					a_w_f.close_togglable_preset();
				}

				$( 'body' ).block( { message: $( '<div class="awf-loader"></div>' ), blockMsgClass: 'blockMsg awf-blockMsg' } );

				if( 'rewrite_page' in awf_data ) {
					a_w_f.request_url().then( function( response ) {
						if( 'url' in response ) { window.location.href = response.url; } else { window.location.href = a_w_f.build_url(); }
					} );

				} else {
					window.location.href = a_w_f.build_url();
				}
			}

		} else if( $preset_wrapper.hasClass( 'awf-ajax' ) ) {

			if( 'redirect_ajax' in awf_data ) {
				a_w_f.load_new_history_state();

			} else {
				if( a_w_f.page_reload ) {
					a_w_f.load_new_history_state();

				} else {
					delete awf_data.pre_button_query;
					a_w_f.build_active_badges();
					a_w_f.update_url();
					a_w_f.ajax_filter( $filter );
				}
			}

		} else if( $preset_wrapper.hasClass( 'awf-sbs' ) ) {
			if( 'sbs' === $filter ) {

				if( ( 'redirect_ajax' in awf_data ) || $preset_wrapper[0].hasAttribute( 'data-sbs-redirect' ) ) {
					if( $preset_wrapper.hasClass( 'awf-sbs-redirect' ) ) {
						if( $preset_wrapper[0].hasAttribute( 'data-sbs-redirect' ) ) {
							var url = $preset_wrapper.attr( 'data-sbs-redirect' );
							var q = $.extend( true, {}, awf_data.query );

							delete q.post_type;

							if( ! ( 'permalinks_on' in awf_data ) ) { delete q.page_id; }

							if( ( 'archive_page' in awf_data ) ) {
								delete q[awf_data.archive_identifier];
								if( 0 === $preset_wrapper.find( '.awf-filter-wrapper[data-taxonomy="' + awf_data.archive_page + '"]' ).length ) {
									delete q[awf_data.archive_page];
								}
							}

							url = url.split('?');

							if( 2 === url.length ) {
								var params = url[1].split('&');
								$.each( params, function( i, p ){
									var param_data = p.split( '=' );
									if( 2 === param_data.length ) { q[param_data[0]] = param_data[1]; }
								} );
							}

							if( ! $.isEmptyObject( q ) ) { url[0] += '?' + $.param( q ).replace( /%2C/g, ',' ); }
							a_w_f.load_new_history_state( url[0] ); // redirect to the requested page

						} else {
							a_w_f.load_new_history_state(); // to shop / archive / sc page
						}
					} else {
						if( $preset_wrapper[0].hasAttribute( 'data-sbs-redirect' ) ) {
							delete awf_data.pre_button_query;

							a_w_f.update_url();
							a_w_f.ajax_filter( true );
						} else {
							a_w_f.update_counts();
						}
					}

				} else {
					delete awf_data.pre_button_query;

					a_w_f.update_url();
					a_w_f.ajax_filter( true );
				}

				$preset_wrapper.removeClass( 'awf-sbs-redirect' );
			}
		}
	};

	a_w_f.ajax_filter = function( $filter ) {
		$( document ).trigger( 'awf_ajax_filter' );

		$( 'body' ).addClass( 'awf-loading-ajax' );

		var ajax_data = {
			action: 'awf', 
			awf_front: 1, 
			awf_action: 'filter',
			awf_query: awf_data.query,
			awf_ajax_extras: ( 'ajax_extras' in awf_data ) ? awf_data.ajax_extras : ''
		};

		if( 'archive_page' in awf_data ) { ajax_data.awf_archive_page = awf_data.archive_page; }

		if( 'ajax_pagination' in awf_data ) {

			if( 'pre_button_query' in awf_data ) { ajax_data.awf_query = awf_data.pre_button_query; }

			if( awf_data.ajax_pagination_loading ) {
				ajax_data.page_number = awf_data.ajax_pagination_number;

				if( 'page_numbers' === awf_data.ajax_pagination.type ) { awf_data.ajax_pagination_loading = false; }              
			}

			if( 'infinite_scroll' === awf_data.ajax_pagination.type ) {
				var ajax_pagination_loading_query = JSON.stringify( ajax_data.awf_query );

				if( awf_data.ajax_pagination_loading && awf_data.ajax_pagination_loading_query !== ajax_pagination_loading_query ) {
					delete ajax_data.page_number;
					awf_data.ajax_pagination_number = 0;
					awf_data.ajax_pagination_end_reached = false;
				}

				awf_data.ajax_pagination_loading_query = ajax_pagination_loading_query;
			}
		}

		if( 'sc_page' in awf_data ) {
			ajax_data.awf_sc_page = awf_data.sc_page;

			var sc_data;
			var $awf_sc = $( '.woocommerce.awf-sc' );

			if( 1 < $awf_sc.length ) {
				awf_data.ajax_mode = 'dedicated_ajax';
			}

			$awf_sc.each( function( i, sc_wrapper ) {
				sc_data = $.extend( true, {}, ajax_data );
				sc_data.awf_sc = {};
				var $sc_wrapper = $( sc_wrapper );

				$sc_wrapper.find( '.awf-sc-var' ).each( function( ii, input ) {
					sc_data.awf_sc[$( input ).attr( 'name' )] = $( input ).val();
				} );

				a_w_f.update_products( sc_data, $sc_wrapper );
			});

			if( ! ( 'page_number' in ajax_data ) ) {
				if( 1 === $awf_sc.length ) {
					a_w_f.update_counts( { 'sc_attrs': sc_data.awf_sc } );
				} else {
					a_w_f.update_counts();
				}
			}

		} else {
			a_w_f.update_products( $.extend( true, {}, ajax_data ), false );
			if( ! ( 'page_number' in ajax_data ) ) { a_w_f.update_counts(); }
		}
	};

	a_w_f.update_products = function( ajax_data, is_sc ) {

		var $wrapper;
		var $loader = $( '<div class="awf-loader"></div>' );
		var is_cm_v2 = false;

		if( false === is_sc ) {
			$wrapper = a_w_f.products_wrappers;

		} else {
			$wrapper = is_sc;
			is_sc = true;
		}

		if( 0 === $wrapper.length ) { return; }

		if( 'ajax_pagination' in awf_data ) {

			if( awf_data.ajax_pagination_loading ) {
				if( 'infinite_scroll' === awf_data.ajax_pagination.type || 'more_button' === awf_data.ajax_pagination.type ) {
					$( '<div class="awf-infinite-scroll-loader" style="position: relative; display: block; width: 100%; height: 100px;"></div>' ).block({ message: $loader }).insertAfter( $wrapper.find( awf_data.products_container ) );
				}

			} else { $wrapper.block({ message: $loader }); }

		} else {
			$wrapper.block({ message: $loader });
		}

		if( ! ( 'skip_loader_adjustment' in awf_data ) ) {
			if( 'fixed' !== $loader.css( 'position' ) ) {
				if( ! ( 'max_padding' in a_w_f ) ) {
					var wrapper_top = parseInt( $wrapper.offset().top );
					var loader_height = parseInt( window.getComputedStyle( $loader.get(0), ':before').height );

					a_w_f.max_padding = parseInt( wrapper_top + $wrapper.innerHeight() - loader_height*1.5 - 10 );
					a_w_f.base_padding = ( document.documentElement.clientHeight / 2 ) - ( loader_height / 2 ) - wrapper_top;
				}

				var padding_top = parseInt( document.documentElement.scrollTop + a_w_f.base_padding );
				if( padding_top > a_w_f.max_padding ) { padding_top = a_w_f.max_padding; }

				$loader.css( 'padding-top', padding_top );
			}
		}

		var url;
		var $response;

		if( 'rewrite_page' in awf_data ) {
			ajax_data.awf_rewrite = a_w_f.get_rewrites_ajax_data();
		}

		if( 'dedicated_ajax' === awf_data.ajax_mode ) {
			url = awf_data.ajax_url;
			ajax_data.awf_nonce = awf_data.nonce;

		} else {

			if( 'rewrite_page' in awf_data ) {
				url = a_w_f.build_url();
			} else {
				url = window.location.href;
			}

			delete ajax_data.action;

			if( 'yes' === awf_data.cm_v2 ) {
				is_cm_v2 = true;
			}
		}

		if( is_cm_v2 ) {
			a_w_f.get_products_cm_v2( url, ajax_data, $wrapper, is_sc );

		} else {

			$.ajax({
				type:       'get',
				url:         url,
				dataType:   'html',
				data:        ajax_data,
				success:  function( response ) {

					if( '-1' === response ) {

						a_w_f.refresh_nonce( function() {
							ajax_data.awf_nonce = awf_data.nonce;
							a_w_f.update_products( ajax_data, is_sc ? $wrapper : false );
						});

						$wrapper.unblock();
						$( 'body' ).removeClass( 'awf-loading-ajax' );
						return;
					}

					if( response ) {

						if( 'ajax_pagination' in awf_data
							&& 'infinite_scroll' === awf_data.ajax_pagination.type
							&& JSON.stringify( ajax_data.awf_query ) !== awf_data.ajax_pagination_loading_query
							)
						{
							$( document ).trigger( 'awf_ajax_products_update_cancellation' );
							return;
						}

						$response = $( response );

						if( $response instanceof jQuery && 0 < $response.length ) {
							a_w_f.parse_ajax_response( $response, ajax_data, $wrapper, is_sc );
						} else {
							a_w_f.get_products_cm_v2( url, ajax_data, $wrapper, is_sc );
						}

					}
				},
				error: function( error_msg ) {
					if( 'debug' in awf_data ) {
						console.log( error_msg );
					} else {
						a_w_f.get_products_cm_v2( url, ajax_data, $wrapper, is_sc );
					}
				}
			});

		}

	};

	a_w_f.get_products_cm_v2 = function( url, ajax_data, $wrapper, is_sc ) {

		var url_parts = url.split('?');
		var params = 'awf_cm_v2=1';

		if( ( 'ajax_pagination' in awf_data ) && awf_data.ajax_pagination_loading && 'page_number' in ajax_data ) {
			if( is_sc ) {
				params += '&product-page=' + ajax_data.page_number;
			} else {
				params += '&paged=' + ajax_data.page_number;
			}
		}

		if( 'awf_rewrite' in ajax_data && 0 < Object.keys( ajax_data.awf_rewrite ).length ) {
			params += '&' + Object.keys( ajax_data.awf_rewrite ).map( function( k ) {
				return 'awf_rewrite[' + k + ']=' + ajax_data.awf_rewrite[k];
			} ).join( '&' );
		}

		if( 2 === url_parts.length ) {
			url = url + '&' + params;
		} else if( 1 === url_parts.length ) {
			url = url + '?' + params;
		}

		$.ajax({
			type:       'get',
			url:         url,
			dataType:   'html',
			success:  function( response ) {

				if( response ) {
					if( 'ajax_pagination' in awf_data
						 && 'infinite_scroll' === awf_data.ajax_pagination.type
						 && JSON.stringify( ajax_data.awf_query ) !== awf_data.ajax_pagination_loading_query
						)
					{
						$( document ).trigger( 'awf_ajax_products_update_cancellation' );
						return;
					}

					var $response = $( response );

					if( $response instanceof jQuery && 0 < $response.length ) {
						a_w_f.parse_ajax_response( $response, ajax_data, $wrapper, is_sc );

					} else {
						if( 'debug' in awf_data ) {
							console.log( 'Filters AJAX call has returned invalid response.' );
						} else {
							window.location.reload();
						}

					}
				}
			},
			error: function( error_msg ) {
				if( 'debug' in awf_data ) {
					console.log( error_msg );
				} else {
					window.location.reload();
				}
			}
		});

	};

	/**
	 * Block themes: copies the text and attributes of an Interactivity API router region from the AJAX response into the region
	 * on the page, keeping the page's nodes (@since 1.8.5)
	 *
	 * The router keeps references to the nodes it rendered: replaced nodes would stay frozen on its next client-side navigation
	 * (e.g. the Product Collection pagination with "Reload full page" off). The region's own attributes are left as they are.
	 *
	 * @param {Element} target The router region on the page
	 * @param {Element} source The same region in the AJAX response
	 * @return {boolean} False when the structures differ (nothing gets changed)
	 */
	a_w_f.sync_router_region = function( target, source ) {

		var same_structure = function( a, b ) {
			if( a.nodeType !== b.nodeType || a.nodeName !== b.nodeName || a.childNodes.length !== b.childNodes.length ) { return false; }

			for( var i = 0; i < a.childNodes.length; i++ ) {
				if( ! same_structure( a.childNodes[i], b.childNodes[i] ) ) { return false; }
			}

			return true;
		};

		var sync = function( a, b ) {
			if( 3 === a.nodeType || 8 === a.nodeType ) {
				if( a.data !== b.data ) { a.data = b.data; }
				return;
			}

			if( a !== target ) {
				$.each( $.makeArray( a.attributes ), function( i, attribute ) {
					if( ! b.hasAttribute( attribute.name ) ) { a.removeAttribute( attribute.name ); }
				} );

				$.each( $.makeArray( b.attributes ), function( i, attribute ) {
					if( a.getAttribute( attribute.name ) !== attribute.value ) { a.setAttribute( attribute.name, attribute.value ); }
				} );
			}

			for( var i = 0; i < a.childNodes.length; i++ ) {
				sync( a.childNodes[i], b.childNodes[i] );
			}
		};

		if( ! same_structure( target, source ) ) { return false; }

		sync( target, source );

		return true;
	};

	/**
	 * Block themes: keeps the Product Results Count nodes rendered by the Interactivity API router on pages loaded with a query string (@since 1.8.5)
	 *
	 * WooCommerce's refresh_sorted_by_live_region() (woocommerce.js) re-inserts the results count HTML 2 seconds after the load of
	 * any page with a query string, for the screen readers: the router would then update its detached nodes on the next client-side
	 * navigation, leaving the visible count frozen. Once the same text gets re-inserted, the router's nodes are put back.
	 * The observers disconnect after the first restore, or after 10 seconds.
	 */
	a_w_f.keep_router_results_count = function() {

		if( ! window.location.search || 'undefined' === typeof MutationObserver ) { return; }

		$( '[data-wp-router-region^="wc-product-results-count"] ' + ( awf_data.result_count_container || '.woocommerce-result-count' ) ).each( function( i, count ) {
			var original_nodes = Array.prototype.slice.call( count.childNodes );
			var original_text = count.textContent;

			var observer = new MutationObserver( function() {
				if( count.firstChild === original_nodes[0] && count.childNodes.length === original_nodes.length ) { return; }

				var originals_text = original_nodes.map( function( node ) { return node.textContent; } ).join( '' );

				if( count.textContent === original_text && originals_text === original_text ) {
					while( count.firstChild ) { count.removeChild( count.firstChild ); }
					original_nodes.forEach( function( node ) { count.appendChild( node ); } );
				}

				observer.disconnect();
			} );

			observer.observe( count, { childList: true } );
			setTimeout( function() { observer.disconnect(); }, 10000 );
		} );
	};

	if( 'block_theme' in awf_data ) { a_w_f.keep_router_results_count(); }

	/**
	 * Updates the page with the AJAX products response
	 *
	 * AJAX pagination requests (Load more / infinite scroll) append the new products; filtering requests replace the products
	 * wrapper (wrapper reload option) or its products, pagination, result count and no results message. Outside of shortcode
	 * pages the breadcrumbs, document title, shop / archive title and description and the meta description get updated too.
	 * Triggers the awf_after_ajax_products_update event.
	 *
	 * Block themes:
	 * - Product Button blocks inserted from the response are not hydrated by the Interactivity API: without the
	 *   wc-interactive class they are handled by the WooCommerce classic add to cart script (see restore_wc_add_to_cart_script);
	 * - the Product Results Count block (an Interactivity API router region) is outside of the products wrapper;
	 * - the Query Title and Term Description blocks of the archives are taken from the full page response.
	 *
	 * @param {jQuery} $response The parsed response HTML
	 * @param {Object} ajax_data The request data (page_number in AJAX pagination requests)
	 * @param {jQuery} $wrapper The products wrapper being updated
	 * @param {boolean} is_sc Whether the products come from a products shortcode
	 */
	a_w_f.parse_ajax_response = function( $response, ajax_data, $wrapper, is_sc ) {

		$response.find( '.add_to_cart_button.wc-interactive' ).removeClass( 'wc-interactive' );

		if( ( 'ajax_pagination' in awf_data ) && awf_data.ajax_pagination_loading && 'page_number' in ajax_data ) {

			if( ( 'ajax_scroll' in awf_data ) && 'more_button' === awf_data.ajax_pagination.type ) {
				$( [document.documentElement, document.body] ).animate( { scrollTop: awf_data.ajax_pagination.last_product.offset().top + awf_data.ajax_pagination.last_product.height() - parseInt( awf_data.ajax_scroll, 10 ) }, 500, 'swing' );
			}

			$wrapper.find( awf_data.ajax_pagination.product_container ).last().after( $response.find( awf_data.ajax_pagination.product_container ) );
			a_w_f.setup_ajax_pagination( $wrapper );

			var $awf_result_count = $response.find( '.awf-ajax-pagination-result-count' ).first();
			if( 0 < $awf_result_count.length ) {
				$wrapper.find( awf_data.result_count_container ).text( $awf_result_count.text() );
				$( '[data-wp-router-region^="wc-product-results-count"] ' + awf_data.result_count_container ).text( $awf_result_count.text() );
			} else {
				$wrapper.find( awf_data.result_count_container ).text( '' );
			}

			$( '.awf-infinite-scroll-loader' ).remove();

		} else {

			if( 'yes' === awf_data.wrapper_reload ) {
				if( 'dedicated_ajax' === awf_data.ajax_mode ) {
					$wrapper.html( $response.html() );
				} else {
					$wrapper.html( a_w_f.extract_products_wrappers( $response ).html() );
					a_w_f.update_breadcrumbs( $response );
				}

			} else {

				var $pagination_containers = $wrapper.find( awf_data.pagination_container );
				var $new_pagination = $response.find( awf_data.pagination_container ).first();

				if( 0 === $new_pagination.length ) {
					$pagination_containers.html( '' );

				} else {
					if( 0 === $pagination_containers.length ) {
						if( ! ( 'pagination_after' in awf_data ) ) {
							a_w_f.setup_pagination_after( $response );
						}

						var $pagination_after = '';

						if( 'pagination_after' in awf_data ) {
							$pagination_after = $wrapper.find( awf_data.pagination_after );
						}

						if( 0 < $pagination_after.length ) {
							$pagination_after.after( $new_pagination );
						} else {
							$wrapper.find( awf_data.products_container ).after( $new_pagination );
						}

					} else {
						$pagination_containers.replaceWith( $new_pagination );
					}
				}

				$( '.awf-pagination-more-btn-container' ).remove();

				var $result_count = $response.find( awf_data.result_count_container ).first();
				var $wrapper_counts = $wrapper.find( awf_data.result_count_container );

				if( 'block_theme' in awf_data && ! is_sc && 'dedicated_ajax' !== awf_data.ajax_mode ) {
					$wrapper_counts = $wrapper_counts.filter( function() { return 0 === $( this ).closest( '[data-wp-router-region]' ).length; } );
				}

				if( 0 === $result_count.length ) {
					$wrapper_counts.html( '' );
				} else {
					$wrapper_counts.replaceWith( $result_count.clone() );
				}

				var $new_products = $response.find( awf_data.products_container ).first();
				var $no_result_container = $wrapper.find( awf_data.no_result_container ).first();

				$no_result_container.html( '' ).hide();

				if( 0 === $new_products.length ) {
					if( 0 === $no_result_container.length ) {
						a_w_f.products_wrappers.find( awf_data.products_container ).before( $response.find( awf_data.no_result_container ).first() );
					} else {
						$no_result_container.replaceWith( $response.find( awf_data.no_result_container ).first() );
					}

					$no_result_container.show();
					$wrapper.find( awf_data.products_container ).html( '' );

				} else {
					$wrapper.find( awf_data.products_container ).html( $new_products.html() );
				}

				$wrapper.unblock();
			}

			if( ! is_sc && 'dedicated_ajax' !== awf_data.ajax_mode ) {
				$( '[data-wp-router-region^="wc-product-results-count"]' ).each( function() {
					var $new_count = $response.find( '[data-wp-router-region="' + $( this ).attr( 'data-wp-router-region' ) + '"]' ).first();
					if( 0 === $new_count.length ) { return; }

					if( ! ( 'block_theme' in awf_data ) || ! a_w_f.sync_router_region( this, $new_count[0] ) ) {
						$( this ).html( $new_count.html() );
					}
				});
			}

			if( 'ajax_scroll' in awf_data ) {
				$( [document.documentElement, document.body] ).animate( { scrollTop: a_w_f.products_wrappers.offset().top - parseInt( awf_data.ajax_scroll, 10 ) }, 500, 'swing' );
			}

			if( 'ajax_pagination' in awf_data ) {
				if( 'infinite_scroll' === awf_data.ajax_pagination.type || 'more_button' === awf_data.ajax_pagination.type ) {
					awf_data.ajax_pagination_number = 1;
				}

				a_w_f.setup_ajax_pagination( $wrapper );
			}

			a_w_f.update_orderby( $wrapper );
		}

		if( ! is_sc ) {
			a_w_f.update_breadcrumbs( $response );

			var $document_title = $response.find( '.awf-document-title' ).first();
			if( 0 < $document_title.length ) { document.title = $("<div/>").html( $document_title.first().html() ).text(); }

			var $shop_title = $response.find( '.awf-wc-shop-title' ).first();

			if( 'archive_page' in awf_data ) {
				if( 'archive_components_support' in awf_data ) {
					if( 0 < $shop_title.length ) { $( 'h1.woocommerce-products-header__title' ).html( $shop_title.html() ); }

					var $archive_description = $response.find( '.term-description' ).first();
					if( 0 < $archive_description.length ) { $( '.term-description' ).html( $archive_description.html() ); }

					if( 'dedicated_ajax' !== awf_data.ajax_mode ) {
						var $block_title = $response.find( '.wp-block-query-title' ).first();
						if( 0 < $block_title.length ) { $( '.wp-block-query-title' ).first().html( $block_title.html() ); }

						var $block_description = $response.find( '.wp-block-term-description' ).first();
						var $page_description = $( '.wp-block-term-description' ).first();

						if( 0 < $block_description.length ) {
							$page_description.replaceWith( $block_description );
						} else {
							$page_description.empty().hide();
						}
					}
				}

			} else {
				if( 0 < $shop_title.length ) { $( 'h1.woocommerce-products-header__title' ).html( $shop_title.html() ); }
			}

			var $meta_description = $response.find( '.awf-meta-description' ).first();
			if( 0 < $meta_description.length && 0 < document.querySelectorAll( 'meta[name="description"]' ).length ) {
				document.querySelector( 'meta[name="description"]' ).setAttribute( 'content', $meta_description.text() );
			}
		}

		a_w_f.build_products_wrappers();
		$( 'body' ).removeClass( 'awf-loading-ajax' );

		$( document ).trigger( 'awf_after_ajax_products_update', [ $response ] );
	};

	/**
	 * Requests the product counts of the current filters state (update_filters AJAX action) and updates the filters
	 *
	 * Updates the count labels, the awf-empty classes (and the disabled state of the "disabled" empty items style),
	 * the dynamic price sliders ranges and the filters' links, then triggers the awf_after_counts_update event.
	 * Only the response of the latest request gets applied; an expired nonce is refreshed and the request repeated.
	 * Inputs are matched by value, not with a selector, as meta data values can contain quotes or backslashes.
	 *
	 * @param {Object|string} [data] Request options: sc_attrs (the products shortcode attributes of a shortcode page); strings are ignored
	 */
	a_w_f.update_counts = function( data ) {

		if( ( 'undefined' === typeof data ) || ( 'string' === typeof data ) ) {
			data = {};
		}

		var callers = [];

		a_w_f.preset_wrappers.each( function( i, el ) {
			callers.push( $( el ).attr( 'id' ) );
		});

		a_w_f.counts_request_i = ( a_w_f.counts_request_i || 0 ) + 1;
		var request_i = a_w_f.counts_request_i;

		$.ajax({
			type:     "get",
			url:      awf_data.ajax_url,
			dataType: "json",
			data:     { 
				action: 'awf', 
				awf_action: 'update_filters',
				awf_front: 1,
				awf_nonce: awf_data.nonce,
				awf_query: awf_data.query,
				awf_ajax_extras: ( 'ajax_extras' in awf_data ) ? awf_data.ajax_extras : '',
				awf_archive_page: ( 'archive_page' in awf_data ) ? awf_data.archive_page : '',
				awf_sc_attrs: ( 'sc_attrs' in data ) ? data.sc_attrs : {},
				awf_rewrite: a_w_f.get_rewrites_ajax_data(),
				awf_callers: callers,
			},
			success:  function( response ) {

				if( request_i !== a_w_f.counts_request_i ) { return; }

				if( -1 === response ) {
					a_w_f.refresh_nonce( function() { a_w_f.update_counts( data ); });
					return;
				}

				if( response ) {

					$.each( response.counts, function( taxonomy, slugs ) {
						$( 'input.awf-filter[data-taxonomy="' + taxonomy + '"]' ).each( function( i, el ) {
							var $filter = $( el );
							var slug = $filter.val();

							if( ! Object.prototype.hasOwnProperty.call( slugs, slug ) ) { return; }

							var count = slugs[slug];
							var $container = $filter.closest( '.awf-filter-container' );
							$container.find( '.awf-filter-count' ).text(count);

							if( count > 0 ) {
								$container.removeClass( 'awf-empty' );
								if( $container.hasClass( 'awf-empty-disabled' ) ) { $filter.prop( 'disabled', false ); }
							} else {
								$container.addClass( 'awf-empty' );
								if( $container.hasClass( 'awf-empty-disabled' ) ) { $filter.prop( 'disabled', true ); }
							}
						});
					});

					if( 'price_filter_min_max' in response ) {
						if( 'min_price' in response.price_filter_min_max && 'max_price' in response.price_filter_min_max ) {
							var min_price = parseFloat( response.price_filter_min_max.min_price );
							var max_price = parseFloat( response.price_filter_min_max.max_price );

							$( '.awf-style-range-slider.awf-filters-price-min .awf-range-slider-container' ).each( function( i, slider) {
								var $slider = $( slider );

								var slider_min = Math.floor( min_price );
								var slider_max = Math.ceil( max_price );
								var step = Math.ceil( parseFloat( $slider.attr( 'data-step' ) ) );

								if( (slider_max - slider_min) < step || (slider_min % step) !== 0 || (slider_max % step) !== 0 ) {
									slider_min = slider_min - (slider_min % step);
									slider_max = slider_max + (step - (slider_max % step));
								}

								$slider.attr( 'data-min-limit', slider_min ).attr( 'data-max-limit', slider_max );

								var $min_control = $slider.find( '.awf-range-slider-min' ).clone( true );
								var $max_control = $slider.find( '.awf-range-slider-max' ).clone( true );

								if( $min_control.hasClass( 'awf-default' ) && $max_control.hasClass( 'awf-default' ) ) {
									$min_control.val( slider_min );
									$max_control.val( slider_max );
									$slider.attr( 'data-min', slider_min ).attr( 'data-max', slider_max );
								}

								if( 'undefined' !== typeof( slider.noUiSlider ) ) {
									slider.noUiSlider.destroy();
								}

								$slider.prepend( $max_control ).prepend( $min_control );
								a_w_f.build_range_slider( slider, slider_min, slider_max );
							} );
						}

					}

					a_w_f.update_hrefs( response );

					a_w_f.update_hide_active_parents( $( '.awf-filter-wrapper.awf-hide-active-terms' ) );

					$( document ).trigger( 'awf_after_counts_update' );

					$.each( a_w_f.pretty_scrollbars, function( i, ps ) { ps.update(); });
				}
			},
			error: function( response ) { console.log( response ); }
		});
	};

	a_w_f.update_orderby = function( $wrappers ) {

		var $containers = $( awf_data.orderby_container );

		if( false === $wrappers ) {
			$wrappers = a_w_f.products_wrappers;

		} else {
			if( 'yes' === awf_data.wrapper_reload ) {
				$wrappers.find( '.woocommerce-ordering select.orderby' ).on( 'change', function() { $( this ).closest( 'form' ).submit(); });

			} else {
				var $selects = $containers.find( 'select' );

				$containers.find( 'input:hidden' ).remove();

				if( 'orderby' in awf_data.query ) {
					if( $selects.first().val() !== awf_data.query['orderby'] ) {
						$selects.val( awf_data.query['orderby'] );
					}

				} else {
					if( 'menu_order' !== $selects.first().val() && $selects.first().find( 'option[value="menu_order"]' ).length > 0 ) {
						$selects.val( 'menu_order' );
					}
				}

				$.each( awf_data.query, function( k, v ) {
					if( 'orderby' === k ) { return true; }
					if( ( 'current_rewrites' in awf_data ) && ( 0 <= awf_data.current_rewrites.indexOf( k ) ) ) { return true; }

					$containers.append( $( '<input>', { type: 'hidden', name: k, value: v } ) );
				});
			}
		}

		if( 'permalinks_on' in awf_data ) {
			if( 'archive_page' in awf_data ) {
				$containers.find( 'input:hidden[name="' + awf_data.archive_page + '"]' ).remove();
			}

		} else {
			if( 'yes' === awf_data.wrapper_reload ) {
				if( ( 'post_type' in awf_data.query ) ) {
					$wrappers.find( 'form.woocommerce-ordering' ).append( $( '<input type="hidden" name="post_type" value="product" />' ) );
				} else if( 'sc_page' in awf_data ) {
					$wrappers.find( 'form.woocommerce-ordering' ).append( $( '<input type="hidden" name="page_id" value="' + awf_data.sc_page + '" />' ) );
				}
			}

			if( 'archive_page' in awf_data ) {
				$containers.find( 'input:hidden[name="' + awf_data.archive_page + '"],input:hidden[name="' + awf_data.archive_page_tax + '"]' ).remove();
				$containers.append( $( '<input>', { type: 'hidden', name: awf_data.archive_page_tax, value: awf_data.query[awf_data.archive_page] } ) );
			}
		}
	};

	a_w_f.update_breadcrumbs = function( $ajax_response ) {

		if( 0 === a_w_f.woocommerce_breadcrumbs.length ) { return; }

		if( 'archive_page' in awf_data ) {
			var $replace_breadcrumb = $ajax_response.find( '#awf-breadcrumbs-support' );
			if( 0 < $replace_breadcrumb.length ) {
				a_w_f.woocommerce_breadcrumbs.contents().last()[0].textContent = $replace_breadcrumb.text();
			}
		}
	};

	a_w_f.reset_all_filters = function( excluded_taxonomies ) {
		excluded_taxonomies = $.merge( excluded_taxonomies, awf_data.reset_all_exceptions );

		$.each( awf_data.query, function( taxonomy ) {
			if( $.inArray( taxonomy, excluded_taxonomies) !== -1 ) { return; }
			a_w_f.reset_filter( taxonomy );
		});
	};

	a_w_f.reset_filter = function( taxonomy ) {
		var $wrappers = $( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"] .awf-filters-container' );

		if( 0 >= $wrappers.length ) {
			delete awf_data.query[taxonomy];
			return;

		} else if( ! ( taxonomy in awf_data.query ) ) {
			if( $wrappers.hasClass( 'awf-style-range-slider' ) ) {
				$wrappers.filter( '.awf-style-range-slider' ).find( '.awf-filter' ).each( function( i, filter ) {
					if( $( filter ).attr( 'data-taxonomy' ) in awf_data.query ) {
						taxonomy = $( filter ).attr( 'data-taxonomy' );
						return true;
					}
				} );
			}

			if( ! ( taxonomy in awf_data.query ) )  { return; }
		}

		if( a_w_f.force_reload && ( a_w_f.force_reload.indexOf( taxonomy ) >= 0 ) ) { a_w_f.page_reload = true; }

		var values;

		if( $wrappers.hasClass( 'awf-product-search' ) || $wrappers.hasClass( 'awf-style-daterangepicker' ) ) {
			values = [awf_data.query[taxonomy]];
		} else {
			values = awf_data.query[taxonomy].toString().split( ',' );
		}

		$.each( values, function( i, v ) {

			if( $wrappers.hasClass( 'awf-style-range-slider' ) ) {
				var $wrapper = $wrappers.filter( '.awf-style-range-slider' ).first();
				if( taxonomy in awf_data.query ) {
					a_w_f.reset_filter_value( $wrapper.find( '.awf-filter' ).first(), $wrapper.find( '.awf-filter-container' ).first() );
				}

			} else if( $( $wrappers[0] ).hasClass( 'awf-product-search' ) || $( $wrappers[0] ).hasClass( 'awf-style-daterangepicker' ) ) {
				a_w_f.reset_filter_value( $( $wrappers[0] ).find( '.awf-filter' ).first(), $( $wrappers[0] ).find( '.awf-filter-container' ).first() );

			} else {

				var $filter = $wrappers.find( '.awf-filter[value="' + $.escapeSelector( v ) + '"]' ).first();

				if( 0 === $filter.length ) { return true; }

				if( $filter[0].hasAttribute( 'data-max-name' ) && ( $filter.attr( 'data-max-name' ) in awf_data.query ) ) {
					var $range_filter = $wrappers.find( '.awf-filter[value="' + $.escapeSelector( v ) + '"][data-next-value="' + $.escapeSelector( awf_data.query[$filter.attr( 'data-max-name' )] ) + '"]' ).first();
					if( 0 !== $range_filter.length ) {
						a_w_f.reset_filter_value( $range_filter, $range_filter.closest( '.awf-filter-container' ) );
					}

				} else {
					a_w_f.reset_filter_value( $filter, $filter.closest( '.awf-filter-container' ) );
				}
			}

		});
	};

	a_w_f.apply_filters_reset = function( $preset_wrapper ) {
		if( 0 < $preset_wrapper.length ) {

			if( ! $preset_wrapper.hasClass( 'awf-ajax' ) && ! $preset_wrapper.hasClass( 'awf-url' ) && ! $preset_wrapper.hasClass( 'awf-sbs' ) ) {
				a_w_f.update_url();
				$preset_wrapper.find( '.awf-form-submit-btn' ).first().trigger( 'click' );

			} else {
				if( 'sbs' in a_w_f ) {
					$( '.awf-sbs' ).each( function( i, wrapper ) {
						if( 'redirect_ajax' in awf_data ) {
							a_w_f.update_sbs( $( wrapper ), 0, false );

						} else {
							if( ( $( wrapper ).hasClass( 'awf-sbs-next-btn-on' ) || $( wrapper ).hasClass( 'awf-button' ) ) && ! wrapper.hasAttribute( 'data-sbs-redirect' ) ) {
								$( wrapper ).addClass( 'awf-sbs-redirect' );
							}

							a_w_f.update_sbs( $( wrapper ), 0, true );
						}
					} );

				} else {
					a_w_f.apply_filter( true, $preset_wrapper );
				}
			}

		} else {
			a_w_f.load_new_history_state();
		}
	};

	a_w_f.get_rewrites_ajax_data = function() {
		var data = {};

		if( 'rewrite_page' in awf_data ) {
			data.rewrite = 1;

			if( 'archive_page' in awf_data ) {
				data.archive_page = awf_data.archive_page;

			} else if( 'sc_page' in awf_data ) {
				data.sc_page = awf_data.sc_page;
			}
		}

		return data;
	}

	a_w_f.request_url = function( query, retried ) {

		if( 'undefined' === typeof( query ) ) {
			query = $.extend( true, {}, awf_data.query );
		}

		var data = {
			action: 'awf',
			awf_front: 1,
			awf_action: 'request_url',
			awf_nonce: awf_data.nonce,
			awf_query: query,
			awf_rewrite: a_w_f.get_rewrites_ajax_data()
		}

		var deferred = $.Deferred();

		$.ajax({
			type:     "get",
			url:      awf_data.ajax_url,
			dataType: "json",
			data: data
		}).then( function( response ) {
			if( -1 === response && ! retried ) {
				a_w_f.refresh_nonce( function() {
					a_w_f.request_url( query, true ).then( function( r ) {
						deferred.resolve( r );
					});
				});
			} else {
				deferred.resolve( -1 === response ? {} : response );
			}
		});

		return deferred.promise();
	}

	a_w_f.build_url = function( query, archive_url ) {

		if( 'undefined' === typeof( query ) ) {
			query = $.extend( true, {}, awf_data.query );
		}

		var url = awf_data.filters_url;

		if( ( 'archive_page' in awf_data ) ) {
			query[awf_data.archive_identifier] = 1;

			if( 'permalinks_on' in awf_data ) {
				if( 'undefined' === typeof archive_url ) {
					if( awf_data.archive_page in query ) {
						url = url.replace( awf_data.archive_page_switch, '/' + query[awf_data.archive_page] + awf_data.archive_page_trailingslash );
					}

				} else {
					url = archive_url;
				}

			} else {
				query[awf_data.archive_page_tax] = query[awf_data.archive_page];
			}

			delete query[awf_data.archive_page];
		}

		if( 'ajax_pagination_url' in awf_data ) {
			if( 'sc_page' in awf_data ) {
				if( 1 < awf_data.ajax_pagination_number ) { query['product-page'] = awf_data.ajax_pagination_number; }

			} else {
				if( 'permalinks_on' in awf_data ) {
					var url_parts = awf_data.ajax_pagination_url.split('?');
					if( 1 < url_parts.length ) { url = url_parts[0]; } else { url = awf_data.ajax_pagination_url; }

				} else {
					if( 1 < awf_data.ajax_pagination_number ) { query.paged = awf_data.ajax_pagination_number; }
				}
			}

			delete awf_data.ajax_pagination_url;

		}

		if( ! $.isEmptyObject( query ) ) { url += '?' + $.param( query ).replace( /%2C/g, ',' ); }

		return url;
	};

	a_w_f.update_hrefs = function( ajax_data ) {

		if( 'links' in ajax_data ) {
			a_w_f.preset_wrappers.filter( '.awf-url' ).each( function( i, preset_wrapper ) {
				var $preset_wrapper = $( preset_wrapper );
				var preset_id = $preset_wrapper.attr( 'data-preset-id' );

				if( preset_id in ajax_data.links ) {
					$.each( ajax_data.links[preset_id], function( filter_id, filters ) {
						var $links = $preset_wrapper.find( '.awf-filters-' + preset_id + '-' + filter_id + '-container a' );
						$.each( filters, function( slug, href ) {
							var nofollow = '';
							if( 'nofollow' in ajax_data && href in ajax_data.nofollow && 1 == ajax_data.nofollow[href] ) {
								nofollow = 'nofollow';
							}
							var link_class = ' awf-' + slug + '-href ';
							$links.filter( function() { return -1 < ( ' ' + this.className + ' ' ).indexOf( link_class ); } ).attr( 'href', href ).attr( 'rel', nofollow );
						});
					});
				}
			});

		} else {
			$( '.awf-url .awf-filter-wrapper' ).each( function( i, wrapper ) {

				if( $( wrapper ).hasClass( 'awf-reset-all' ) ) {
					if( 'premium' in a_w_f ) { a_w_f.update_reset_all_hrefs( $( wrapper ) ); }

				} else if( $( wrapper ).hasClass( 'awf-single' ) || $( wrapper ).hasClass( 'awf-range' ) ) {
					$( wrapper ).find( '.awf-filter' ).each( function( ii, filter ) {

						var $filter = $( filter );
						var query = $.extend( true, {}, awf_data.query );
						var taxonomy = $filter.attr( 'data-taxonomy' );

						if( ! ( taxonomy in query ) ) {
							query[taxonomy] = '';
						}

						if( $filter.hasClass( 'awf-default' ) || $filter.val() === query[taxonomy] ) {
							if( ! ( ( 'archive_page' in awf_data ) && taxonomy === awf_data.archive_page ) ) {
								delete query[taxonomy];

								if( $filter.is( '[data-max-name]' ) ) { delete query[$filter.attr( 'data-max-name' )]; }
							}

						} else {
							query[taxonomy] = $filter.val();
							if( $filter.is( '[data-max-name]' ) ) { query[$filter.attr( 'data-max-name' )] = $filter.attr( 'data-next-value' ); }
						}

						if( $filter.is( '[data-archive-permalink]' ) ) {
							$filter.closest( 'a' ).attr( 'href', a_w_f.build_url( query, $filter.attr( 'data-archive-permalink' ) ) );
						} else {
							$filter.closest( 'a' ).attr( 'href', a_w_f.build_url( query ) );
						}

					});

				} else if( $( wrapper ).hasClass( 'awf-multi' ) ) {

					$( wrapper ).find( '.awf-filter' ).each( function( ii, filter ) {

						var $filter = $( filter );
						var query = $.extend( true, {}, awf_data.query );
						var taxonomy = $filter.attr( 'data-taxonomy' );
						var values;
						if( taxonomy in query ) { values = query[taxonomy].split( ',' ); } else { values = []; }

						if( $filter.is( ':checked' ) ) {
							values = $.grep( values, function( v ) { return v !== $filter.val(); } );

						} else {
							$filter.parents( 'ul' ).prev( 'li.awf-filter-container' ).find( '.awf-filter' ).each( function( i, f ) {
								values = $.grep( values, function( v ) { return v !== $( f ).val(); } );
							});

							$filter.parents( 'li.awf-filter-container' ).next( 'ul' ).find( '.awf-filter' ).each( function( i, f ) {
								values = $.grep( values, function( v ) { return v !== $( f ).val(); } );
							});

							values.push( $filter.val() );
						}

						if( values.length > 0 ) {
							values.sort();
							query[taxonomy] = values.join( ',' );

						} else {
							if( ( 'archive_page' in awf_data ) && taxonomy === awf_data.archive_page ) {
								query[taxonomy] = $filter.val();
							} else {
								delete query[taxonomy];
							}
						}

						$filter.closest( 'a' ).attr( 'href', a_w_f.build_url( query ) );
					});
				}
			});
		}
	};

	a_w_f.range_slider_onchange = function( range_container, values, min, max ) {
		var $range_container = $( range_container );

		if( ( $range_container.hasClass( 'awf-button-filter' ) || $range_container.hasClass( 'awf-range-btn' ) ) && ! ( 'pre_button_query' in awf_data ) ) {
			awf_data.pre_button_query = $.extend( true, {}, awf_data.query );
		}

		if( $range_container.hasClass( 'awf-reset-all' ) && typeof a_w_f.range_slider_reset_all === 'function' ) {
			a_w_f.range_slider_reset_all( $range_container );
		}

		a_w_f.range_slider_update_values( range_container, values, min, max );

		var $preset_wrapper = $range_container.closest( '.awf-preset-wrapper' );

		if( $preset_wrapper.hasClass( 'awf-sbs' ) ) {

			if( '1' === $range_container.attr( 'data-force-sbs-redirect' ) ) {
				$preset_wrapper.addClass( 'awf-sbs-redirect' );
			}

			a_w_f.update_sbs( $preset_wrapper, $range_container.closest( '.awf-filter-wrapper' ).first().attr( 'data-sbs-i' ), ( '1' === $range_container.attr( 'data-apply-sbs' ) ) );
		}

		if( ! ( $range_container.hasClass( 'awf-range-btn' ) || $preset_wrapper.hasClass( 'awf-button' ) ) ) {
			a_w_f.apply_filter( true, $preset_wrapper );
		}
	};

	a_w_f.range_slider_update_values = function( range_container, values, min, max ) {
		var $range_container = $( range_container );
		var taxonomy = $range_container.find( '.awf-filter.awf-range-slider-min').first().attr( 'data-taxonomy' );

		values[0] = parseFloat( values[0] );
		values[1] = parseFloat( values[1] );

		$( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"] .awf-range-slider-container' ).each( function( i, filter_container ) {

			var $min_filter = $( filter_container ).find( '.awf-range-slider-min' );
			var $max_filter = $( filter_container ).find( '.awf-range-slider-max' );

			$min_filter.val( values[0] );
			$max_filter.val( values[1] );

			$( filter_container ).attr( 'data-min', values[0] ).attr( 'data-max', values[1] );

			if( values[0] === parseFloat( min ) ) { $min_filter.addClass( 'awf-default' ); } else { $min_filter.removeClass( 'awf-default' ); }
			if( values[1] === parseFloat( max ) ) { $max_filter.addClass( 'awf-default' ); } else { $max_filter.removeClass( 'awf-default' ); }

			if( filter_container === range_container ) {

				$( filter_container ).addClass( 'awf-active' );

				a_w_f.update_query( $min_filter, $range_container, false );
				a_w_f.update_query( $max_filter, $( range_container ), true );

				$( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"] .awf-range-filter-container.awf-active' ).removeClass( 'awf-active' ).find( 'input.awf-filter' ).prop( 'checked', false );
				$( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"] .awf-range-filter-container input[value="' + $.escapeSelector( values[0] ) + '"][data-next-value="' + $.escapeSelector( values[1] ) + '"]' ).prop( 'checked', true ).closest( '.awf-filter-container' ).addClass( 'awf-active' );

			} else {
				filter_container.noUiSlider.set( [values[0], values[1]] );
				$( filter_container ).removeClass( 'awf-active' );
			}
		});
	};

	a_w_f.daterangepicker_update_values = function( $daterangepicker, $filter, $filter_container ) {

		if( $filter.hasClass( 'awf-button-filter' ) && ! ( 'pre_button_query' in awf_data ) ) {
			awf_data.pre_button_query = $.extend( true, {}, awf_data.query );
		}

		$( '.awf-style-daterangepicker .awf-filter[data-taxonomy="' + $filter.attr( 'data-taxonomy' ) + '"]' ).each( function( i, el ) {

			var $el = $( el );
			var is_caller = ( $el.attr( 'id' ) === $filter.attr( 'id' ) );
			var $el_daterangepicker = $el.siblings( '.awf-daterangepicker' );
			var $el_filter_container = $el.closest( '.awf-filter-container' );

			if( 0 === $filter.val().length ) {

				$el_daterangepicker.data( 'daterangepicker' ).setStartDate( moment().utc().format( $el_daterangepicker.data( 'daterangepicker' ).locale.format ) );

				if( $el_daterangepicker.data( 'daterangepicker' ).singleDatePicker ) {
					$el_daterangepicker.data( 'daterangepicker' ).setEndDate( moment().utc().format( $el_daterangepicker.data( 'daterangepicker' ).locale.format ) );
				} else {
					$el_daterangepicker.data( 'daterangepicker' ).setEndDate( moment().utc().add( 2, 'd' ).format( $el_daterangepicker.data( 'daterangepicker' ).locale.format ) );
				}

				$el.val( '' );
				$el_daterangepicker.val( '' );
				$el_filter_container.removeClass( 'awf-active' );

			} else {
				if( ! is_caller ) {
					$el.val( $filter.val() );
					$el_daterangepicker.val( $daterangepicker.val() );

					$el_daterangepicker.data( 'daterangepicker' ).setStartDate( $daterangepicker.data( 'daterangepicker' ).startDate.format( $el_daterangepicker.data( 'daterangepicker' ).locale.format ) );
					$el_daterangepicker.data( 'daterangepicker' ).setEndDate( $daterangepicker.data( 'daterangepicker' ).endDate.format( $el_daterangepicker.data( 'daterangepicker' ).locale.format ) );
				}

				$el_filter_container.addClass( 'awf-active' );
			}
		});

		a_w_f.update_query( $filter, $filter_container, true );
	};

	a_w_f.update_sbs = function( $preset_wrapper, i, apply_filters ) {
		if( $preset_wrapper.hasClass( 'awf-sbs-redirect' )
				&& ( ( 'redirect_ajax' in awf_data ) || $preset_wrapper[0].hasAttribute( 'data-sbs-redirect' ) )
			) {
			a_w_f.apply_filter( 'sbs', $preset_wrapper );
			return;
		}

		var current_i = i = parseInt( i );
		var next_i = i + 1;
		var total = parseInt( $preset_wrapper.attr( 'data-sbs-total' ) );
		var gap = false;
		var filter_wrappers = {};

		for( var fi = i; fi <= total; fi++ ) {
			if( fi === 0 ) { continue; }

			var $filter_wrapper = $( $preset_wrapper ).find( '.awf-sbs-' + fi );
			if( 0 === $filter_wrapper.length ) { continue; }

			var has_active_filters = a_w_f.filter_wrapper_has_active( $filter_wrapper );

			if( 0 === i ) {
				if( has_active_filters ) {
					if( gap ) {
						a_w_f.reset_filter( $filter_wrapper.attr( 'data-taxonomy' ) );
					} else {
						current_i++; next_i++;
					}

				} else {
					gap = true;
				}

			} else {
				if( has_active_filters ) {
					if( gap ) {
						a_w_f.reset_filter( $filter_wrapper.attr( 'data-taxonomy' ) );
					} else {
						if( fi === next_i && ( $preset_wrapper.hasClass( 'awf-button' ) || fi < total ) ) {
							current_i = fi; next_i = current_i + 1;
						}
					}

				} else {
					if( current_i >= 1 && fi === current_i ) { next_i = current_i; current_i--; }
					gap = true;
				}
			}

			if( $preset_wrapper.hasClass( 'awf-sbs-unhide' ) && fi < next_i ) {
				$filter_wrapper.removeClass( 'awf-hidden' );
			} else {
				$filter_wrapper.addClass( 'awf-hidden' );
			}

			filter_wrappers[fi] = $filter_wrapper;
		}

		if( next_i < 2 ) { $preset_wrapper.addClass( 'awf-sbs-first' ); } else { $preset_wrapper.removeClass( 'awf-sbs-first' ); }
		$preset_wrapper.removeClass( 'awf-sbs-next-btn-hidden' ).removeClass( 'awf-sbs-last' );

		var show = next_i;
		var update_counts = true;

		if( $preset_wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {

			if( current_i < 1 || next_i > total || ( next_i === total && apply_filters ) ) {
				$preset_wrapper.addClass( 'awf-sbs-next-btn-hidden' );
			}

			if( current_i === i ) { update_counts = false; }
			if( next_i === 2 && i > 0 && i !== next_i ) { $preset_wrapper.addClass( 'awf-sbs-first' ); }

			if( i > 0 && i === current_i ) { show = current_i; }
		}

		if( show > total ) { show = total; } else {
			if( ! ( show in filter_wrappers ) ) {
				var $fw = $( $preset_wrapper ).find( '.awf-sbs-' + show );
				if( 0 < $fw.length ) { filter_wrappers[show] = $fw; }
			}
		}

		if( show in filter_wrappers ) { 
			var $loading = filter_wrappers[show].has( '.awf-filters-container:not(.awf-style-range-slider):not(.awf-product-search):not(.awf-style-daterangepicker)' );

			if( 0 < $loading.length ) {
				filter_wrappers[show].addClass( 'awf-sbs-loading' );

				$( document ).one( 'awf_after_counts_update', function() {
					filter_wrappers[show].removeClass( 'awf-sbs-loading' );
				}); 
			}

			filter_wrappers[show].removeClass( 'awf-hidden' );
		}

		if( $preset_wrapper.hasClass( 'awf-sbs-submit-last' ) && next_i > total ) {

			if( ! gap ) {

				$preset_wrapper.addClass( 'awf-sbs-last' );

				if( apply_filters ) {
					if( $preset_wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {
						apply_filters = false;
					} else {
						if( ! $preset_wrapper.hasClass( 'awf-button' ) ) { $preset_wrapper.addClass( 'awf-sbs-redirect' ); }
					}

				} else {

					if( ! $preset_wrapper.hasClass( 'awf-button' ) ) {
						if( current_i === total && i !== 0 ) { $preset_wrapper.addClass( 'awf-sbs-redirect' ); }
					}

				}
			}

		} else {

			if( apply_filters ) {
				if( $preset_wrapper.hasClass( 'awf-sbs-submit-last' ) ) {
					apply_filters = false;
					if( $preset_wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {
						update_counts = true;
					}

				} else {
					if( $preset_wrapper.hasClass( 'awf-button' ) ) { apply_filters = false; } else { $preset_wrapper.addClass( 'awf-sbs-redirect' ); }
				}
			}
		}

		if( next_i > total && ( i === (next_i - 1) ) ) {
			update_counts = false;

			if( $preset_wrapper.hasClass( 'awf-sbs-next-btn-on' ) && ! $preset_wrapper.hasClass( 'awf-button' ) ) {
				$preset_wrapper.addClass( 'awf-sbs-redirect' );
			}
		}

		if( apply_filters || $preset_wrapper.hasClass( 'awf-sbs-redirect' ) ) {
			a_w_f.apply_filter( 'sbs', $preset_wrapper );

		} else {
			if( update_counts ) {
				a_w_f.update_counts();

			} else {
				if( show in filter_wrappers ) {
					filter_wrappers[show].removeClass( 'awf-sbs-loading' );

					var $has_ps = filter_wrappers[show].find( '.awf-pretty-scrollbars' );

					if( 0 < $has_ps.length ) {
						$.each( a_w_f.pretty_scrollbars, function( i, ps ) { if( ps.element === $has_ps[0] ) { ps.update(); return false; } });
					}
				}
			}
		}
	};

	a_w_f.filter_wrapper_has_active = function( $filter_wrapper ) {
		if( $filter_wrapper.attr( 'data-taxonomy' ) in awf_data.query ) {
			return true;
		} else {
			if( $filter_wrapper[0].hasAttribute( 'data-taxonomy-max' ) && ( $filter_wrapper.attr( 'data-taxonomy-max' ) in awf_data.query ) ) {
				return true;
			}
		}

		return false;
	};

	a_w_f.update_url = function() {

		if( 'rewrite_page' in awf_data ) {

			a_w_f.request_url().then( function( response ) {
				if( 'url' in response ) {
					window.history.pushState( { awf_ajax_call: true }, '', response.url );
				} else {
					window.history.pushState( { awf_ajax_call: true }, '', a_w_f.build_url() );
				}
			} );

		} else {
			var url = a_w_f.build_url();
			window.history.pushState( { awf_ajax_call: true }, '', url );
		}
	};

	a_w_f.build_products_wrappers = function() {
		if( 'products_wrapper' in awf_data ) {
			a_w_f.products_wrappers = $( awf_data.products_wrapper );

		} else if( 'products_container' in awf_data ) {
			a_w_f.products_wrappers = $( awf_data.products_container ).parent();

			if( 0 === a_w_f.products_wrappers.length ) {
				a_w_f.products_wrappers = $( awf_data.no_result_container ).first().parent();
			}

		} else {
			a_w_f.products_wrappers = $([]);
		}
	};

	a_w_f.extract_products_wrappers = function( $html ) {
		var $wrappers;

		if( 'products_wrapper' in awf_data ) {
			$wrappers = $html.find( awf_data.products_wrapper );

		} else if( 'products_container' in awf_data ) {
			$wrappers = $html.find( awf_data.products_container ).parent();

			if( 0 === $wrappers.length ) {
				$wrappers = $html.find( awf_data.no_result_container ).first().parent();
			}
		}

		if( 'undefined' === typeof( $wrappers ) ) {
			$wrappers = $([]);
		}

		return $wrappers;
	};

	a_w_f.setup_pagination_after = function( $container ) {
		var classes_array = [];

		$container.find( awf_data.pagination_container ).each( function() {
			var classes = $( this ).prev().attr( 'class' );

			if( 'undefined' === typeof( classes ) ) {
				classes = '';
			} else {
				classes = classes.split( /\s+/ ).join( '.' );
			}

			if( 0 < classes.length ) {
				classes_array.push( '.' + classes );
			}
		} );

		if( 0 < classes_array.length ) {
			awf_data.pagination_after = classes_array.join( ',' );
		}
	}

	a_w_f.setup_ajax_pagination = function( $wrappers ) {

		var $pagination_containers = $wrappers.find( awf_data.pagination_container );

		awf_data.ajax_pagination_loading = false;

		if( 'page_numbers' === awf_data.ajax_pagination.type ) {
			if( 0 === $pagination_containers.length ) { return; }

			var $page_numbers = $pagination_containers.find( awf_data.ajax_pagination.page_number );

			if( 'block_pagination' in awf_data.ajax_pagination ) {
				$page_numbers = $page_numbers.add( $pagination_containers.find( awf_data.ajax_pagination.next ) ).add( $pagination_containers.find( awf_data.ajax_pagination.prev ) );
			}

			$page_numbers
				.off( 'click' )
				.on( 'click', function( event ) {
					event.preventDefault();

					var $page_number = $( this );
					var number = '';

					if( $page_number.is( awf_data.ajax_pagination.next ) ) {
						if( 'block_pagination' in awf_data.ajax_pagination ) {
							$page_number = $pagination_containers.find( '.current' ).next( awf_data.ajax_pagination.page_number );
						} else {
							$page_number = $pagination_containers.find( '.current' ).first().parent().next().find( awf_data.ajax_pagination.page_number );
						}

					} else if( $page_number.is( awf_data.ajax_pagination.prev ) ) {
						if( 'block_pagination' in awf_data.ajax_pagination ) {
							$page_number = $pagination_containers.find( '.current' ).prev( awf_data.ajax_pagination.page_number );
						} else {
							$page_number = $pagination_containers.find( '.current' ).first().parent().prev().find( awf_data.ajax_pagination.page_number );
						}
					}

					number = $page_number.text().replace( /[^0-9]/gi, '' );
					if( 0 === number.length ) { return; }

					awf_data.ajax_pagination_number = parseInt( number, 10 );
					awf_data.ajax_pagination_url = $page_number.attr( 'href' );
					awf_data.ajax_pagination_loading = true;

					if( 'rewrite_page' in awf_data ) {
						window.history.pushState( { awf_ajax_call: true }, '', awf_data.ajax_pagination_url );
					} else {
						a_w_f.update_url();
					}

					a_w_f.ajax_filter( true );
			});

		} else if( 'infinite_scroll' === awf_data.ajax_pagination.type ) {
			if( ( 'sc_page' in awf_data ) && 1 < a_w_f.products_wrappers.length ) { return; }

			$pagination_containers.hide();

			a_w_f.setup_ajax_pagination_next( $pagination_containers.first() );

			awf_data.ajax_pagination.last_product = $wrappers.find( awf_data.ajax_pagination.product_container ).last();
			if( 0 === awf_data.ajax_pagination.last_product.length ) { return; }
			awf_data.ajax_pagination.is_top = ( 'is_adjustment' in awf_data ) ? awf_data.ajax_pagination.last_product.offset().top + parseInt( awf_data.is_adjustment, 10 ) : awf_data.ajax_pagination.last_product.offset().top - ( 2 * awf_data.ajax_pagination.last_product.height() );

			if( ! ( 'initiated' in awf_data.ajax_pagination ) && ! awf_data.ajax_pagination_end_reached ) {
				var $window = $( window );
				awf_data.ajax_pagination.body = $( 'body' );
				awf_data.ajax_pagination_loading_query = JSON.stringify( awf_data.query );

				$( document ).on( 'awf_after_ajax_products_update awf_ajax_products_update_cancellation', function() {
					var $w = $( window );
					if( $w.height() >= $( document ).height() ) { $w.trigger( 'scroll' ); }
				} );

				$window.on( 'scroll touchstart', function() {
						var $w = $( this );

						if( 0 === awf_data.ajax_pagination.last_product.length ) { return; }

						if ( ! awf_data.ajax_pagination_end_reached
								&& ! awf_data.ajax_pagination_loading
								&& ! awf_data.ajax_pagination.body.hasClass( 'awf-loading-ajax' )
								&& ! ( awf_data.ajax_pagination.body.hasClass( 'awf-togglable-preset-on' ) && a_w_f.togglable_preset.hasClass( 'awf-left-popup-sidebar-mode' ) )
								&& ( $w.scrollTop() + $w.height() ) >= awf_data.ajax_pagination.is_top
						) {
							awf_data.ajax_pagination_loading = true;
							a_w_f.ajax_filter( true );
						}
				});

				if( $window.height() >= $( document ).height() ) { $window.trigger( 'scroll' ); }

				awf_data.ajax_pagination.initiated = true;
			}

		} else if( 'more_button' === awf_data.ajax_pagination.type ) {

			if( 0 === $pagination_containers.length ) { return; }

			if( ( 'sc_page' in awf_data ) && 1 < a_w_f.products_wrappers.length ) { return; }

			awf_data.ajax_pagination.last_product = $wrappers.find( awf_data.ajax_pagination.product_container ).last();
			if( 0 === awf_data.ajax_pagination.last_product.length ) { return; }

			$pagination_containers.hide();

			a_w_f.setup_ajax_pagination_next( $pagination_containers.first() );

			if ( ! awf_data.ajax_pagination_end_reached ) {
				$( '<div class="awf-pagination-more-btn-container"><button type="button" title="' + awf_data.i18n.ajax_pagination_more_button + '" class="awf-pagination-more-btn">' + awf_data.i18n.ajax_pagination_more_button + '</button></div>' )
					.on( 'click', function() {
						var $button = $( this );

						awf_data.ajax_pagination_loading = true;
						a_w_f.ajax_filter( true );

						$button.remove();
					})
					.insertAfter( $wrappers.find( awf_data.products_container ) );
			}
		}
	};

	a_w_f.setup_ajax_pagination_next = function( $container ) {
		if( ! ( 'ajax_pagination_number' in awf_data ) ) { awf_data.ajax_pagination_number = 1; }

		if( 1 === awf_data.ajax_pagination_number ) {
			awf_data.ajax_pagination_last = 0;

			var $last_container = $container.find( awf_data.ajax_pagination.page_number + ':not(.next)' ).last();
			if( 0 < $last_container.length ) {
				var text = $last_container.text().replace( /[^0-9]/gi, '' );
				if( 0 < text.length ) { awf_data.ajax_pagination_last = parseInt( text, 10 ); }
			}
		}

		var next_number = parseInt( ( awf_data.ajax_pagination_number + 1 ), 10 );

		if( next_number > awf_data.ajax_pagination_last ) {
			awf_data.ajax_pagination_end_reached = true;

		} else {
			awf_data.ajax_pagination_number = next_number;
			awf_data.ajax_pagination_end_reached = false;
		}
	};

	a_w_f.setup_togglable_preset = function() {

		a_w_f.togglable_preset = $( '.awf-togglable-preset' );

		if( 0 < a_w_f.togglable_preset.length ) {
			if( 1 < a_w_f.togglable_preset.length ) {
				a_w_f.togglable_preset.each( function( i, el ) {
					if( 0 < i ) { $( el ).remove(); }
				});

				a_w_f.togglable_preset = $( '.awf-togglable-preset' );
			}

		} else {
			a_w_f.togglable_preset = $( '.awf-togglable-on-s-preset' );

			if( 1 < a_w_f.togglable_preset.length ) {
				a_w_f.togglable_preset.each( function( i, el ) {
					if( 0 < i ) { $( el ).removeClass( 'awf-togglable-on-s-preset' ); }
				});

				a_w_f.togglable_preset = $( '.awf-togglable-on-s-preset' );
			}
		}

		if( 0 < a_w_f.togglable_preset.length ) {

			a_w_f.togglable_preset.css( 'opacity', '1' );
			a_w_f.insert_togglable_preset_btn();

			$( document ).on( 'awf_ajax_filter', function() {
				if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
					if( a_w_f.togglable_preset.hasClass( 'awf-togglable-preset' )
						 || ( a_w_f.togglable_preset.hasClass( 'awf-togglable-on-s-preset' ) && $( 'body' ).hasClass( 'awf-togglable-preset-mode-on' ) )
					) {
						a_w_f.move_togglable_preset_to_placeholder();
					}
				}

				if( awf_data.togglable_preset.close_preset_on_ajax_update ) {
					a_w_f.close_togglable_preset();
				}
			} );

			$( document ).on( 'awf_after_ajax_products_update', function() {
				if( 0 === $( '.awf-togglable-preset-btn' ).length ) { a_w_f.insert_togglable_preset_btn(); }

				if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
					if( a_w_f.togglable_preset.hasClass( 'awf-togglable-preset' )
						 || ( a_w_f.togglable_preset.hasClass( 'awf-togglable-on-s-preset' ) && $( 'body' ).hasClass( 'awf-togglable-preset-mode-on' ) )
					) {
						a_w_f.move_togglable_preset_above_products();
					}

				}
			} );

			if( a_w_f.togglable_preset.hasClass( 'awf-togglable-on-s-preset' ) ) {

				if( a_w_f.togglable_preset.attr( 'data-responsive-width' ) >= window.innerWidth ) {

					if( a_w_f.togglable_preset.hasClass( 'awf-left-popup-sidebar-mode' ) ) {
						a_w_f.togglable_preset.hide();
						setTimeout( function() {
							a_w_f.togglable_preset.show();

							var $thl = a_w_f.togglable_preset.find( '.awf-filter-wrapper.awf-thl' );
							if( 0 < $thl.length && ( 'update_thl' in a_w_f ) ) {
								a_w_f.update_thl( $thl );
							}
						}, 1000);
					}

					$( 'body' ).addClass( 'awf-togglable-preset-mode-on' );

					if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
						a_w_f.move_togglable_preset_above_products();
					}
				}

				$( window ).resize( function() {
					if( a_w_f.togglable_preset.attr( 'data-responsive-width' ) >= window.innerWidth ) {
						if( ! $( 'body' ).hasClass( 'awf-togglable-preset-mode-on' ) ) {
							$( 'body' ).addClass( 'awf-togglable-preset-mode-on' );
							if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
								a_w_f.move_togglable_preset_above_products();
							}
						}

					} else {
						if( $( 'body' ).hasClass( 'awf-togglable-preset-mode-on' ) ) {
							$( 'body' ).removeClass( 'awf-togglable-preset-mode-on' );
							if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
								a_w_f.move_togglable_preset_to_placeholder();
							}
						}
					}
				});

			} else {
				if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
					a_w_f.move_togglable_preset_above_products();
				}
			}

			if( a_w_f.togglable_preset.hasClass( 'awf-fix-popup-close-btn' ) && ! a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) && 0 === $( '#awf-fixed-popup-close-btn' ).length ) {
				a_w_f.togglable_preset.find( '.awf-togglable-preset-close-btn' ).first().appendTo( 'body' ).attr( 'id', 'awf-fixed-popup-close-btn');
			}

			$( '.awf-togglable-preset-close-btn' ).on( 'click', a_w_f.close_togglable_preset );        
		}
	};

	a_w_f.move_togglable_preset_above_products = function() {
		a_w_f.togglable_preset.after( '<div id="awf-togglable-preset-placeholder"></div>' );
		a_w_f.togglable_preset.insertAfter( $( '.awf-togglable-preset-btn' ) );
	};

	a_w_f.move_togglable_preset_to_placeholder = function() {
		a_w_f.togglable_preset.insertBefore( $( '#awf-togglable-preset-placeholder' ) );
		$( '#awf-togglable-preset-placeholder' ).remove();
	};

	a_w_f.insert_togglable_preset_btn = function() {

		var $togglable_preset_btn = $( '<div class="awf-togglable-preset-btn" role="button" aria-label="' + awf_data.i18n.togglable_preset_btn_label + '" tabindex="0"><i class="fas fa-bars awf-togglable-preset-btn-icon"></i><span>' + awf_data.i18n.togglable_preset_btn_label + '</span></div>' );

		var $position = $( '.annasta-toggle-filters-button' ).first();

		if( 0 < $position.length ) {
			$togglable_preset_btn.insertBefore( $position );

		} else {

			if( 0 < awf_data.togglable_preset.insert_btn_before_container.length ) {
				$position = $( awf_data.togglable_preset.insert_btn_before_container ).first();
			}

			if( 0 < $position.length ) {
				$togglable_preset_btn.insertBefore( $position );

			} else if( 0 < a_w_f.products_wrappers.length ) {
				$togglable_preset_btn.prependTo( a_w_f.products_wrappers.first() );

				if( 'fixed' === $togglable_preset_btn.css( 'position' ) ) {
					$togglable_preset_btn.appendTo( $( 'body' ) );

				} else {
					if( 'body' === awf_data.products_wrapper ) {
						$togglable_preset_btn.insertBefore( $( [awf_data.products_container, awf_data.no_result_container].join( ',' ) ).first() );
					}
				}
			} else {
				return;
			}
		}

		if( 'fixed' === $togglable_preset_btn.css( 'position' ) ) {
			a_w_f.togglable_preset.removeClass( 'awf-above-products-mode' ).addClass( 'awf-left-popup-sidebar-mode' );
		}

		if( a_w_f.togglable_preset.hasClass( 'awf-togglable-preset' ) ) {
			$togglable_preset_btn.addClass( 'awf-show-togglable-preset-btn' );
		}

		$togglable_preset_btn
		.off( 'click' )
		.on( 'click', function() {

			if( a_w_f.togglable_preset.hasClass( 'awf-left-popup-sidebar-mode' ) ) {
				$( 'body' ).addClass( 'awf-togglable-preset-on' );

				a_w_f.togglable_preset.before( '<div class="awf-togglable-preset-overlay"></div>' );
				$( '.awf-togglable-preset-overlay' ).on( 'click', a_w_f.close_togglable_preset );

				$( '.awf-togglable-preset-close-btn' ).trigger( 'focus' );

			} else if( a_w_f.togglable_preset.hasClass( 'awf-above-products-mode' ) ) {
				$( 'body' ).toggleClass( 'awf-togglable-preset-on' );
			}

			if( ! a_w_f.togglable_preset.find( '.awf-pretty-scrollbars' ).first().hasClass( 'ps--active-y' ) ) {
				$.each( a_w_f.pretty_scrollbars, function( i, ps ) {
					if( a_w_f.togglable_preset.has( $( ps.element ) ) ) { ps.update(); }
				});
			}

		})
		.off( 'keydown' )
		.on( 'keydown', function( event ) {
			if( event.keyCode === 13 || event.keyCode === 32 ) {
				event.preventDefault();

				$( this ).trigger( 'click' );
			}
		})
	};

	a_w_f.close_togglable_preset = function() {

		var $b = $( 'body' );

		if( $b.hasClass( 'awf-togglable-preset-on' ) ) {
			$b.removeClass( 'awf-togglable-preset-on' );
			$( '.awf-togglable-preset-overlay' ).remove();

			if( ! ( 'disable_accessibility_support' in awf_data ) ) {
				$( '.awf-togglable-preset-btn' ).trigger( 'focus' );
			}
		}
	};

	a_w_f.toggle_collapsible = function( $filter_title_container ) {

		if( 0 === $filter_title_container.length ) { return; }

		var $fw = $filter_title_container.closest( '.awf-filter-wrapper' );
		$fw.toggleClass( 'awf-collapsed' );

		if( $fw.hasClass( 'awf-collapsed' ) ) {
			$filter_title_container.attr( 'aria-expanded', 'false' );

		} else {
			$filter_title_container.attr( 'aria-expanded', 'true' );
			$fw.find( '.awf-filters-container :focusable' ).first().trigger( 'focus' );

			var $has_ps = $fw.find( '.awf-pretty-scrollbars' ).first();

			if( 0 < $has_ps.length ) {
				$.each( a_w_f.pretty_scrollbars, function( i, ps ) {
					if( ps.element === $has_ps[0] ) {
						ps.update();
						return false;
					}
				});
			}

			if( $fw.hasClass( 'awf-thl' ) ) {
				a_w_f.update_thl( $fw );
			}
		}
	};

	a_w_f.build_range_slider = function ( range_container ) {
		var $range_container = $( range_container );

		var range_values = $range_container.attr( 'data-values' ).split( '--' );
		$( range_values ).each( function( i, v ) {
			range_values[i] = parseFloat( v );
		});

		var min = parseFloat( range_values[0] );
		var max = parseFloat( range_values[range_values.length-1] );

		if( $range_container.hasClass( 'awf-price-range-slider-container' ) ) {

			var min_limit = parseFloat( $range_container.attr( 'data-min-limit' ) );
			var max_limit = parseFloat( $range_container.attr( 'data-max-limit' ) );

			if( ( min !== min_limit) || ( max !== max_limit) ) {
				range_values = range_values.filter( function( value ) {
					if( value <= min_limit || value >= max_limit ) { return false; }

					return true;
				});

				range_values.unshift( min_limit );
				range_values.push( max_limit );

				min = min_limit;
				max = max_limit;
			}
		}

		var format = {
			decimals: $range_container.attr( 'data-decimals' ),
			mark: $range_container.attr( 'data-decimals-separator' ),
			thousand: $range_container.attr( 'data-thousand-separator' ),
			prefix: $range_container.attr( 'data-prefix' ),
			suffix: $range_container.attr( 'data-postfix' ) 
		}

		var display_tooltips = false;

		if( ( format.mark === format.thousand ) || 'disable_thousand_separator' in awf_data ) {
			$range_container.attr( 'data-thousand-separator', '' );
			format.thousand = '';
		}

		if( 'above_handles' === $range_container.attr( 'data-tooltips' ) ) {
			display_tooltips = [ wNumb( format ), wNumb( format ) ];
		}

		noUiSlider.create( range_container, {
			range: {
				'min': [min],
				'max': [max]
			},
			start: [parseFloat( $range_container.find( '.awf-range-slider-min' ).val() ), parseFloat( $range_container.find( '.awf-range-slider-max' ).val() )],
			step: parseFloat( $range_container.attr( 'data-step' ) ),
			pips: {
				mode: 'values',
				values: range_values,
				density: 5,
				format: wNumb( format )
			},
			connect: true,
			tooltips: display_tooltips,
			behaviour: 'drag'
		});

		range_container.noUiSlider.on( 'change', function( values, handle ) {
			a_w_f.range_slider_onchange( range_container, values, min, max );
		});

		if( 'premium' in a_w_f ) { a_w_f.set_interactive_slider_tooltips( range_container ); }
	};

	a_w_f.get_ajax_history_state = function () {
		var history_state = window.history.state;

		if( 'object' === typeof( history_state ) && null !== history_state ) {
			history_state.awf_ajax_call = true;
		} else {
			history_state = { awf_ajax_call: true };
		}

		return history_state;
	};

	a_w_f.load_new_history_state = function( url ) {

		if( 'undefined' === typeof( url ) ) {

			if( 'rewrite_page' in awf_data ) {
				$( 'body' ).block( { message: $( '<div class="awf-loader"></div>' ), blockMsgClass: 'blockMsg awf-blockMsg' } );

				a_w_f.request_url().then( function( response ) {

					if( 'url' in response ) {
						a_w_f.load_new_history_state( response.url );

					} else {
						url = a_w_f.build_url();
						a_w_f.load_new_history_state( url );
					}
				} );

			} else {
				url = a_w_f.build_url();
				a_w_f.load_new_history_state( url );
			}

		} else {

			var history_state = a_w_f.get_ajax_history_state();

			window.history.replaceState( history_state, document.title, window.location.href );
			window.history.pushState( history_state, '', url );
			window.location.reload();
		}
	};

	$( window ).on( 'popstate', function( event ) {
		if( ( 'undefined' !== typeof( event.originalEvent.state ) && null !== event.originalEvent.state ) && ( 'awf_ajax_call' in event.originalEvent.state ) ) {
			window.location.reload();
		}
	});

	if( ! ( 'redirect_ajax' in awf_data ) ) {

		window.history.replaceState( a_w_f.get_ajax_history_state(), document.title, window.location.href );

		$( window ).on( 'beforeunload', function() {
			var state = window.history.state;

			if( 'object' === typeof( state ) && null !== state ) {
				delete state.awf_ajax_call;
			}

			window.history.replaceState( state, document.title, window.location.href );
		});

		$( 'body' ).addClass( 'awf-filterable' );

		a_w_f.build_products_wrappers();

		a_w_f.page_reload = false;
		if( 'no' === awf_data.wrapper_reload ) {
			if( a_w_f.products_wrappers.find( awf_data.products_container ).length < a_w_f.products_wrappers.length && 0 < a_w_f.products_wrappers.find( awf_data.no_result_container ).first().length ) {
				a_w_f.page_reload = true;
			}
		}

		a_w_f.update_orderby( false );
		a_w_f.setup_togglable_preset();

		if( ( 'title_badges' in awf_data ) || 'yes' === awf_data.wrapper_reload ) {
			$( '<div id="awf-title-badges-storage" style="display: none;" class="awf-active-badges-container"></div>' ).insertAfter( a_w_f.products_wrappers );
		}

		if( 'ajax_pagination' in awf_data ) {
			$( '.awf-preset-wrapper.awf-ajax.awf-button' ).find( '.awf-filter, .awf-range-slider-container, .awf-taxonomy-range-slider-container' ).addClass( 'awf-button-filter' );
			a_w_f.setup_ajax_pagination( a_w_f.products_wrappers );
		}

		$( '.awf-force-reload .awf-filter' ).each( function( i, filter ) {
			var $filter = $( filter );
			if( 0 === i ) {
				if( a_w_f.force_reload ) {
					if( ! ( $filter.attr( 'data-taxonomy' ) in a_w_f.force_reload ) ) {
						a_w_f.force_reload.push( $filter.attr( 'data-taxonomy' ) );
					}
				} else {
					a_w_f.force_reload = [$filter.attr( 'data-taxonomy' )];
				}
			}
			$filter.on( 'click', function() { a_w_f.page_reload = true; });
		});

		a_w_f.woocommerce_breadcrumbs = $( '.woocommerce-breadcrumb' );

		if( 'undefined' !== typeof $.blockUI ) {
			$.blockUI.defaults.message = '<div class="awf-loader"></div>';
			$.blockUI.defaults.overlayCSS = { backgroundColor: '#fff', opacity: 0.5, cursor: 'none' };
			$.blockUI.defaults.css = { border: 'none' };
		}
	}

	$( '.awf-filter' ).each( function( i, filter ) {
		a_w_f.set_filter_events( $( filter ) );
	});

	a_w_f.update_hide_active_parents( $( '.awf-filter-wrapper.awf-hide-active-terms' ) );

	var $button_filters = $( '.awf-filter-wrapper.awf-button-filter' ).filter( '.awf-single, .awf-multi' );

	if( 0 < $button_filters.length ) {
		a_w_f.update_filter_submit_btn( $button_filters );
		$( document ).on( 'awf_after_counts_update', function() { a_w_f.update_filter_submit_btn( $button_filters ); } );
	}

	$( '.awf-range-slider-container' ).each( function( i, el ) {
		var $el = $( el );

		if( i === 0 ) { $el.addClass( 'awf-active' );  }
		a_w_f.build_range_slider( el );

		if( $el.hasClass( 'awf-range-btn' ) ) {
			$el.parent().find( '.awf-apply-filter-btn' ).on( 'click', function() {
				a_w_f.build_active_badges();
			} );
		}
	});

	$( '.awf-sbs' ).each( function( nn, wrapper ) {
		a_w_f.sbs = 'yes';
		var $wrapper = $( wrapper );
		var apply = true;
		var force_redirect = false;

		if( $wrapper.hasClass( 'awf-sbs-submit-last' ) ) { apply = false; }

		if( $wrapper.hasClass( 'awf-button' ) ) {
			apply = false;
			$wrapper.find( '.awf-apply-filter-btn' ).on( 'click', function() {
				if( ( 'redirect_ajax' in awf_data ) || wrapper.hasAttribute( 'data-sbs-redirect' ) ) { $wrapper.addClass( 'awf-sbs-redirect' ); }
				a_w_f.apply_filter( 'sbs', $wrapper );
			});
		} else {
			if( ! $wrapper.hasClass( 'awf-sbs-submit-last' ) ) { force_redirect = true; }
		}

		if( $wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {
			apply = false;
			var redirect_next = force_redirect;
			force_redirect = false;

			$wrapper.find( '.awf-sbs-next-btn' ).on( 'click', function() {
				if( redirect_next ) { $wrapper.addClass( 'awf-sbs-redirect' ); }
				a_w_f.update_sbs( $wrapper, 0, true );
			});

		}

		if( $wrapper.hasClass( 'awf-sbs-back-btn-on' ) ) {
			$wrapper.find( '.awf-sbs-back-btn' ).on( 'click', function() {
				var i = parseInt( $wrapper.find( '.awf-filter-wrapper:not(.awf-hidden)' ).last().attr( 'data-sbs-i' ) ) - 1;

				if( $wrapper.hasClass( 'awf-sbs-next-btn-on' ) ) {
					a_w_f.reset_filter( $wrapper.find( '.awf-filter-wrapper.awf-sbs-' + (i + 1) ).attr( 'data-taxonomy' ) );
				} else {
					a_w_f.reset_filter( $wrapper.find( '.awf-filter-wrapper.awf-sbs-' + i ).attr( 'data-taxonomy' ) );
					if( i < 2 ) { i = 0; }
				}

				a_w_f.update_sbs( $wrapper, i, apply );
			});
		}

		$wrapper.find( '.awf-filter[type="checkbox"], .awf-filter[type="radio"]' ).on( 'click', function() {
			if( force_redirect ) { $wrapper.addClass( 'awf-sbs-redirect' ); }
			a_w_f.update_sbs( $wrapper, $( this ).closest( '.awf-filter-wrapper' ).first().attr( 'data-sbs-i' ), apply );
		});
		$wrapper.find( '.awf-filter[type="search"]' ).on( 'change', function() {
			if( force_redirect ) { $wrapper.addClass( 'awf-sbs-redirect' ); }
			a_w_f.update_sbs( $wrapper, $( this ).closest( '.awf-filter-wrapper' ).first().attr( 'data-sbs-i' ), apply );
		});
		$wrapper.find( '.awf-range-slider-container' ).each( function( i, range ) {
			$( range ).attr( 'data-force-sbs-redirect', ( force_redirect ? '1' : '0' ) ).attr( 'data-apply-sbs', ( apply ? '1' : '0' ) ).closest( '.awf-filter-wrapper' ).first().addClass( 'awf-sbs-range-slider' );
		});
		$wrapper.find( '.awf-taxonomy-range-slider-container' ).each( function( i, slider ) {
			$( slider ).attr( 'data-force-sbs-redirect', ( force_redirect ? '1' : '0' ) ).attr( 'data-apply-sbs', ( apply ? '1' : '0' ) );
		});
		$wrapper.find( '.awf-daterangepicker' ).each( function( i, daterangepicker ) {
			$( daterangepicker ).on( 'apply.daterangepicker cancel.daterangepicker', function() {
				if( force_redirect ) { $wrapper.addClass( 'awf-sbs-redirect' ); }
				a_w_f.update_sbs( $wrapper, $( daterangepicker ).closest( '.awf-filter-wrapper' ).first().attr( 'data-sbs-i' ), apply );
			});
		});

		a_w_f.update_sbs( $wrapper, 0, false );
	});

	/**
	 * Block theme Product Button blocks inserted by AJAX (see parse_ajax_response) are handled by the WooCommerce classic add to cart script:
	 * the block's own feedback is reproduced on the classic add to cart events ("N in cart" text, View cart link hidden again
	 * 10 seconds after the latest addition)
	 */
	a_w_f.is_ajax_block_button = function( $button ) {
		return ( $button instanceof jQuery ) && $button.hasClass( 'wc-block-components-product-button__button' ) && ! $button.hasClass( 'wc-interactive' );
	};

	$( document.body )
		.on( 'adding_to_cart', function( e, $button ) {
			if( a_w_f.is_ajax_block_button( $button ) ) { $button.css( 'opacity', '0.6' ).attr( 'aria-busy', 'true' ); }
		})
		.on( 'added_to_cart ajax_request_not_sent.adding_to_cart', function( e, fragments, cart_hash, $button ) {
			if( ! a_w_f.is_ajax_block_button( $button ) ) { return; }

			$button.css( 'opacity', '' ).removeAttr( 'aria-busy' );
			if( 'added_to_cart' !== e.type || ! fragments ) { return; }

			var $block = $button.closest( '.wc-block-components-product-button' );
			var context = {};
			try { context = JSON.parse( $block.attr( 'data-wp-context' ) ); } catch( err ) {}

			var quantity = parseInt( $block.attr( 'data-awf-in-cart' ) || context.tempQuantity, 10 ) || 0;
			quantity += parseInt( context.quantityToAdd, 10 ) || 1;
			$block.attr( 'data-awf-in-cart', quantity );

			if( context.inTheCartText ) { $button.children( 'span' ).first().text( context.inTheCartText.replace( '###', quantity ) ); }
			var $view_cart = $block.find( '.added_to_cart' ).first().parent( 'span' );
			$view_cart.removeAttr( 'hidden' );

			clearTimeout( $block.data( 'awf-view-cart-timeout' ) );
			$block.data( 'awf-view-cart-timeout', setTimeout( function() { $view_cart.attr( 'hidden', '' ); }, 10000 ) );
		});

	$( document ).on( 'click', '.awf-url label', function() {
		if( $( this ).siblings( 'input' ).first().is( ':disabled' ) ) { return; }

		$( this ).siblings( 'input' ).prop( 'checked', true );    
	});

	$( document ).on( 'click', '.awf-apply-filter-btn', function() {
		a_w_f.apply_filter( true, $( this ).closest( '.awf-preset-wrapper' ) );
	});

	$( document ).on( 'submit', '.awf-filters-form', function() {
		$( this ).find( '.awf-filter' ).each( function( i, filter ) {
			var name = $( filter ).attr( 'name' );

			var brackets_pos = name.lastIndexOf( '[]' );
			if( -1 < brackets_pos ) { name = name.substr( 0, brackets_pos ); }

			if( ! ( name in awf_data.query ) ) {
				$( filter ).attr( 'disabled', 'disabled' ); }
		});
	});

	$( document ).on( 'click', '.awf-collapsible .awf-filter-title-container', function() { a_w_f.toggle_collapsible( $( this ) ); });

	a_w_f.cc_filters = $( '.awf-collapsible-children' );

	if( 0 < a_w_f.cc_filters.length ) {

		a_w_f.cc_filters.each( function( i, filter ) {
			var $fsc = $( filter );

			$fsc.children( 'ul').first().on( 'click', '.awf-parent-container:not(.awf-hide-collapse-button)', function( event ) {

				if( ( 'target' in event ) && ! $( event.target ).hasClass( 'awf-filter-container' ) ) { return; }

				var $filter_container = $( this );
				var $filter_wrapper = $filter_container.closest( '.awf-filter-wrapper' );
				$filter_container.toggleClass( 'awf-collapsed-on' );
				$filter_container.next( '.awf-children-container' ).toggleClass( 'awf-collapsed' );

				if( $filter_container.hasClass( 'awf-collapsed-on' ) ) {
					$filter_container.attr( 'aria-expanded', 'false' );
				} else {
					$filter_container.attr( 'aria-expanded', 'true' );
				}

				$filter_container.find( 'label' ).first().trigger( 'focus' ); // Talkback fix

				var $a_filter = $filter_container.find( '.awf-filter' ).first();
				if( $a_filter.length > 0 ) {
					$.each( a_w_f.pretty_scrollbars, function( i, ps ) {
						if( 0 < $( ps.element ).closest( '.awf-filter-wrapper' ).is( '[data-taxonomy="' + $a_filter.attr( 'data-taxonomy' ) + '"]' ) ) {
							ps.update();
						}
					});

					if( $filter_wrapper.hasClass( 'awf-thl' ) ) {
						a_w_f.update_thl( $filter_wrapper );
					}
				}
			});

			if( ( 'premium' in a_w_f ) && 0 < $fsc.find( '.awf-empty-hidden').first().length ) {
				a_w_f.adjust_cc_filters( $fsc );

				$( document ).on( 'awf_after_counts_update', function() {
					a_w_f.adjust_cc_filters( $fsc );
				} );
			}
		} );
	}

	a_w_f.preset_wrappers.find( '.awf-terms-search' ).each( function() {
		var $ts = $( this );

		$ts.on( 'input', function() {
			awf_search_filter_terms( $( this ) );
		});

		$ts.siblings( '.awf-clear-terms-search-btn' ).on( 'click', function() {
			awf_search_filter_terms( $( this ).siblings( '.awf-terms-search' ).val( '' ).trigger( 'focus' ) );
		});
	});

	awf_register_reset_btns();
	a_w_f.build_active_badges();

	$( '.awf-block-deselection-container .awf-filter-container' ).addClass( 'awf-block-deselection' ).each( function() {
		var taxonomy = '';

		$( this ).find( '.awf-filter' ).each( function() {
			taxonomy = $( this ).attr( 'data-taxonomy' );

			$( this ).on( 'click', function() {
				if( taxonomy in awf_data.query && -1 === awf_data.query[taxonomy].toString().indexOf( ',' ) ) {
					$( '.awf-filter[data-taxonomy="' + taxonomy + '"][value="' + $.escapeSelector( awf_data.query[taxonomy] ) + '"]' ).closest( '.awf-filter-container' ).addClass( 'awf-is-last-active' );
					$( '.awf-active-badge[data-taxonomy="' + taxonomy + '"]' ).addClass( 'awf-is-last-active' );
				} else {
					$( '.awf-filter-wrapper[data-taxonomy="' + taxonomy + '"] .awf-filter-container' ).removeClass( 'awf-is-last-active' );
					$( '.awf-active-badge[data-taxonomy="' + taxonomy + '"]' ).removeClass( 'awf-is-last-active' );
				}
			} );
		});

		if( taxonomy in awf_data.query && -1 === awf_data.query[taxonomy].toString().indexOf( ',' ) ) {
			$( '.awf-filter[data-taxonomy="' + taxonomy + '"][value="' + $.escapeSelector( awf_data.query[taxonomy] ) + '"]' ).closest( '.awf-filter-container' ).addClass( 'awf-is-last-active' );
			$( '.awf-active-badge[data-taxonomy="' + taxonomy + '"]' ).addClass( 'awf-is-last-active' );  
		}

	} );

	if( 0 < $( '.awf-product-categories' ).length ) {
		$( document ).on( 'awf_after_ajax_products_update', function( event, $response ) {
			var $categories_list = $response.find( '.awf-product-categories' ).first();
			if( 0 < $categories_list.length ) {
				$( '.awf-product-categories' ).replaceWith( $categories_list );
			} else {
				$( '.awf-product-categories' ).html( '' );
			}
		} );
	}

	a_w_f.accessibility_alert = function( text ) {

		if( 'disable_accessibility_support' in awf_data ) { return; }

		setTimeout( function() {
			$( '#awf-accessibility-alert' ).css( 'display', 'block' ).attr( 'role', 'alert' ).attr( 'aria-live', 'assertive' ).text( text );
			setTimeout( function() {
				$( '#awf-accessibility-alert' ).css( 'display', 'none' ).attr( 'role', '' ).attr( 'aria-live', '' );
			}, 2000);
		}, 500);

	}

	if( ! ( 'disable_accessibility_support' in awf_data ) ) {

		$( document ).on( 'keydown', '.awf-active-badge', function( event ) {
			if( event.keyCode === 13 || event.keyCode === 32 ) {
				event.preventDefault();
				this.click();
			}
		});

		$( document ).on( 'focusout', '.awf-extra-badges, .awf-extra-reset-btn-container', function( e ) {
			delete a_w_f.blockui_focus_backup;
		} );

		$( document ).on( 'awf_after_ajax_products_update', function( event, $response ) {

			if( 'ajax_pagination_end_reached' in awf_data ) { return; }

			if( 'blockui_focus_backup' in a_w_f ) {
				if( a_w_f.blockui_focus_backup.is( ':focusable' ) ) {
					a_w_f.blockui_focus_backup.trigger( 'focus' );

				} else {
					var $bfb = a_w_f.blockui_focus_backup.find( ':focusable' ).first();

					if( 1 === $bfb.length ) {
						$bfb.trigger( 'focus' );
					} else {
						$bfb = a_w_f.blockui_focus_backup.closest( '.awf-filter-wrapper' ).find( ':focusable' ).first();
						if( 1 === $bfb.length ) {
							$bfb.trigger( 'focus' );
						} else {
								$( awf_data.products_container ).find( ':focusable' ).first().trigger( 'focus' ).trigger( 'blur' );
						}
					}
				}

				delete a_w_f.blockui_focus_backup;

			} else {
					$( awf_data.products_container ).find( ':focusable' ).first().trigger( 'focus' ).trigger( 'blur' );
			}

			var alert = $( '.woocommerce-result-count' ).first().text();

			if( 0 < alert.length ) {
				a_w_f.accessibility_alert( alert );
			} else {
				alert = $( awf_data.no_result_container ).first().text();
				if( 0 < alert.length ) {
					a_w_f.accessibility_alert( alert );
				} 
			}

		} );

		a_w_f.preset_wrappers.each( function() {
			var $pw = $( this );

			$pw.on( 'focusout', function( e ) {
				if( 0 === $pw.has( $( e.relatedTarget ) ).length ) {
					if( $pw.hasClass( 'awf-togglable-preset' ) && awf_data.togglable_preset.close_preset_on_ajax_update ) {
						a_w_f.blockui_focus_backup = $( '.awf-togglable-preset-btn' );

					} else {
						a_w_f.blockui_focus_backup = $( e.target );

						if( a_w_f.blockui_focus_backup.hasClass( 'awf-reset-active-container' ) ) {
							a_w_f.blockui_focus_backup = a_w_f.blockui_focus_backup.closest( '.awf-filter-wrapper' ).first();
						} else if( a_w_f.blockui_focus_backup.hasClass( 'awf-reset-btn' ) ) {
							a_w_f.blockui_focus_backup = a_w_f.blockui_focus_backup.closest( '.awf-preset-wrapper' ).first()
						} else if( a_w_f.blockui_focus_backup.hasClass( 'awf-active-badge' ) ) {
								a_w_f.blockui_focus_backup = a_w_f.blockui_focus_backup.closest( '.awf-filter-wrapper, .awf-preset-wrapper' ).first();
						}
					}
				}
			} );

			$pw.find( '.awf-filter-wrapper' ).each( function() {
				var $fw = $( this );
				var fw_is;
				var $cont;

				if( $fw.hasClass( 'awf-date' ) ) {
					fw_is = 'date';
				} else if( 0 < $fw.find( '.awf-product-search' ).first().length ) {
					$cont = $fw.find( '.awf-search-autocomplete' ).first();
					if( 0 < $cont.length ) {
						fw_is = 'search_ac';
					} else {
						fw_is = 'search';
					}
				} else if( $fw.hasClass( 'awf-range' ) && 0 < $fw.find( '.awf-style-range-slider' ).first().length ) {
					fw_is = 'slider';
				} else {
					fw_is = 'list';
					$cont = $fw.find( '.awf-filters-container' ).first();

					$( document ).on( 'awf_after_setup', function() {
						$fw.children( '.awf-pretty-scrollbars' ).find( '.ps__thumb-y' ).attr( 'tabindex', '' );
					} );
				}

				$fw.on( 'keydown', function( e ) {

					switch( e.keyCode ) {
						case 40:
							e.preventDefault();

							var $active = $( e.target );

							if( 'search_ac' === fw_is && $cont.has( $active ) ) {
								if( $active.is( 'a' ) ) {
									var f = false;

									$cont.find( 'a' ).each( function( i, a ) {
										if( f ) {
											$( a ).trigger( 'focus' );
											return false;
										} else {
											if( $active.is( $( a ) ) ) { f = true; }
										}
									});
								} else {
									$cont.find( 'a' ).first().trigger( 'focus' );
								}

							} else if( 'list' === fw_is ) {
								if( ! $active.is( 'label' ) ) {
									$active = $active.find( 'label:focusable' ).first();
								}

								if( 0 === $active.length ) {
									$active = $fw.find( 'label:focusable' ).first();

								} else {
									var f = false;

									$fw.find( 'label:focusable' ).each( function( i, label ) {
										if( f ) {
											$active = $( label );
											return false;
										} else {
											if( $active.is( $( label ) ) ) { f = true; }
										}
									});                  
								}

								$active.trigger( 'focus' );
							}

							break;
						case 38:            
							e.preventDefault();
							var $active = $( e.target );

							if( 'search_ac' === fw_is && $cont.has( $active ) ) {
								if( $active.is( 'a' ) ) {
									var all = $cont.find( 'a' ).get().reverse();
									var f = false;

									$( all ).each( function( i, a ) {
										if( f ) {
											$( a ).trigger( 'focus' );
											return false;
										} else {
											if( $active.is( $( a ) ) ) { f = true; }
										}
									});
								} else {
									$cont.find( 'a' ).last().trigger( 'focus' );
								}

							} else if( 'list' === fw_is ) {

								if( ! $active.is( 'label' ) ) {
									$active = $active.find( 'label:focusable' ).first();
								}

								if( 0 === $active.length ) {
									$active = $fw.find( 'label:focusable' ).last();

								} else {
									var $all = $fw.find( 'label:focusable' ).get().reverse();
									var f = false;

									$( $all ).each( function( i, label ) {
										if( f ) {
											$active = $( label );
											return false;
										} else {
											if( $active.is( $( label ) ) ) { f = true; }
										}
									});
								}

								$active.trigger( 'focus' );                
							}

							break;
						case 39:
							e.preventDefault();
							var $active = $( e.target ).closest( '.awf-parent-container.awf-collapsed-on' );

							if( 1 === $active.length ) {
								$active.trigger( 'click' );
							}

							break;
						case 37:
							e.preventDefault();
							var $active = $( e.target ).closest( '.awf-filter-container:not(.awf-collapsed-on)' );

							if( 1 === $active.length ) {
								$active.trigger( 'click' );
							}

							break;
						case 27:
							var $active = $( e.target );

							if( ! $active.hasClass( 'awf-dropdown' ) ) {
								$active = $active.closest( '.awf-dropdown' );
							}

							if( 0 < $active.length && ! $active.hasClass( 'awf-collapsed' ) ) {
								$active.find( '.awf-filter-title-container').trigger( 'focus' ).trigger( 'click' );
							}

							break;

						case 9:
							if( 'list' === fw_is ) {

								if( ! e.shiftKey ) {
									var $active = $( e.target );

									if( $active.hasClass( 'awf-terms-search' ) ) {
										e.preventDefault();
										$( e.target ).siblings( '.awf-clear-terms-search-btn' ).trigger( 'focus' );

									} else if( $active.hasClass( 'awf-clear-terms-search-btn' ) ) {
										e.preventDefault();
										$active.closest( '.awf-filters-container' ).find( 'label:focusable' ).first().trigger( 'focus' );
									}
								}
							}

							break;

						defaut: break;
					}
				} );

				$fw.find( '.awf-filters-container > ul' ).first()
					.on( 'focusin', function( e ) {
						if( 0 === $( this ).has( $( e.relatedTarget ) ).length ) {
							var $ul = $( this );

							if( 'list' === fw_is ) {
								$ul.find( 'label' ).attr( 'tabindex', '-1');

								if( ! $( e.target ).is( 'label:focusable' ) && ! $( e.target ).is( '.awf-terms-search' ) ) {
									$ul.find( 'label:focusable' ).first().trigger( 'focus' );
								}
							}
						}
					} )
					.on( 'focusout', function( e ) {
						if( 0 === $( this ).has( $( e.relatedTarget ) ).length ) {
							var $fsc = $( this );

							if( 'list' === fw_is ) {
								$fsc.find( 'label[tabindex="-1"]' ).attr( 'tabindex', '0' );
							}
						}
					} )
				;

				if( $pw.hasClass( 'awf-url' ) ) {
					$fw.on( 'keydown', 'label', function( event ) {
						if( event.keyCode === 13 || event.keyCode === 32 ) {
							event.preventDefault();
							event.stopPropagation();

							$( this ).siblings( '.awf-filter' ).first().trigger( 'click' );
						}
					});

				} else {
					$fw.on( 'keydown', 'label', function( event ) {
						if( event.keyCode === 13 || event.keyCode === 32 ) {
							event.preventDefault();
							event.stopPropagation();

							$( this ).siblings( '.awf-filter' ).first().trigger( 'click' );
						}
					});
				}

			});

			var $parent_cs = $pw.find( '.awf-collapsible-children .awf-filter-container.awf-parent-container:not(.awf-hide-collapse-button)' ).attr( 'role', 'button' ).attr( 'aria-label', awf_data.i18n.cc_button_label ).attr( 'tabindex', '-1' ).attr( 'aria-expanded', 'false' );
			$parent_cs.not( '.awf-collapsed' ).attr( 'aria-expanded', 'true' );

			$pw.on( 'keydown', '.awf-filter-title-container, .awf-reset-btn, .awf-reset-active-container, .awf-togglable-preset-close-btn, .awf-thl-more-btn, .awf-thl-less-btn, .awf-apply-filter-btn, .awf-submit-btn', function( event ) {
				if( event.keyCode === 13 || event.keyCode === 32 ) {
					event.preventDefault();
					this.click();
				}
			});
		});

		$( '.awf-product-search-autocomplete-container' ).on( 'keydown', 'a', function( e ) {
			if( e.keyCode === 13 || e.keyCode === 32 ) {
				e.preventDefault();
				this.click();
			}
		});
	}

	if( 'undefined' !== typeof PerfectScrollbar ) {
		$( '.awf-pretty-scrollbars' ).each( function( i, container ) {
			var ps = new PerfectScrollbar( container, { suppressScrollX: true, suppressScrollY: false, wheelPropagation: true } );
			a_w_f.pretty_scrollbars.push( ps );
		});
	}

	a_w_f.resize_cid = 0;

	a_w_f.preset_wrappers.each( function() {
		var $ss_layouts = $( this ).find( '.awf-ss-layout' );

		if( 0 < $ss_layouts.length ) {

			var rw = this.getAttribute( 'data-responsive-width' );

			$ss_layouts.each( function() {
				var $ssl = $( this );

				if( window.innerWidth <= rw ) {
					$ssl.removeClass( $ssl.attr( 'data-layout' ) ).addClass( $ssl.attr( 'data-ss-layout' ) );
				} else {
					$ssl.removeClass( $ssl.attr( 'data-ss-layout' ) ).addClass( $ssl.attr( 'data-layout' ) );
				}    
			});

			var debounce_resize = null;

			$( window ).resize( function() {
				var cid = a_w_f.resize_cid = ++a_w_f.resize_cid;
				clearTimeout( debounce_resize );

				debounce_resize = setTimeout( function() {
					if( cid === a_w_f.resize_cid ) {
						$ss_layouts.each( function() {
							var $ssl = $( this );
							if( window.innerWidth <= rw ) {
								$ssl.removeClass( $ssl.attr( 'data-layout' ) ).addClass( $ssl.attr( 'data-ss-layout' ) );
							} else {
								$ssl.removeClass( $ssl.attr( 'data-ss-layout' ) ).addClass( $ssl.attr( 'data-layout' ) );
							}    
						});
					}
				}, 200);
			} );
		}
	});

	/**
	 * annasta Product Categories / Brands blocks and shortcodes outside of the Navigation block: popups of the dropdowns and of the collapsed children (@since 1.8.5)
	 *
	 * Popups open on hover (CSS) and with their toggle buttons (touch screens); a popup opened with its button stays open until a click outside,
	 * Escape, or the focus leaving it. The first level drops down under its parent, the deeper levels open on the side; both on the side with enough free space (right preferred); deeper levels keep their parent's side while it has enough space.
	 */
	a_w_f.setup_terms_lists = function() {

		var close_popups = function( $except ) {
			$( '.awf-terms-popup-item.awf-terms-open' ).not( $except ).removeClass( 'awf-terms-open' ).children( '.awf-terms-toggle' ).attr( 'aria-expanded', 'false' );
		};

		var get_popup_width = function( popup ) {
			if( popup.offsetWidth ) { return popup.offsetWidth; }

			popup.style.visibility = 'hidden';
			popup.style.display = 'block';
			var width = popup.offsetWidth;
			popup.style.display = '';
			popup.style.visibility = '';

			return width;
		};

		var position_popup = function( $item ) {
			var $popup = $item.children( '.awf-terms-popup' );
			if( ! $popup.length ) { return; }

			var rect = $item[0].getBoundingClientRect();
			var viewport = document.documentElement.clientWidth;
			var width = get_popup_width( $popup[0] );

			if( 0 < $item.parent().closest( '.awf-terms-popup' ).length ) {
				var space_right = viewport - rect.right;
				var flyout_left = $item.parent().closest( '.awf-terms-popup-item' ).hasClass( 'awf-terms-flyout-left' )
					? ( rect.left >= width || rect.left > space_right )
					: ( space_right < width && rect.left > space_right );

				$item.toggleClass( 'awf-terms-flyout-left', flyout_left );
			} else {
				var space_from_left = viewport - rect.left;
				$item.toggleClass( 'awf-terms-align-right', space_from_left < width && rect.right > space_from_left );
			}
		};

		$( document ).on( 'mouseenter focusin', '.awf-terms-popup-item', function() {
			position_popup( $( this ) );
		} );

		$( document ).on( 'click', '.awf-terms-toggle', function() {
			var $item = $( this ).closest( '.awf-terms-popup-item' );
			var open = ! $item.hasClass( 'awf-terms-open' );

			close_popups( $item.parents( '.awf-terms-popup-item' ) );
			position_popup( $item );
			$item.toggleClass( 'awf-terms-open', open );
			$( this ).attr( 'aria-expanded', open ? 'true' : 'false' );
		} );

		$( document ).on( 'click', function( e ) {
			close_popups( $( e.target ).parents( '.awf-terms-popup-item' ) );
		} );

		$( document ).on( 'focusout', '.awf-terms-popup-item.awf-terms-open', function( e ) {
			if( e.relatedTarget && ! $.contains( this, e.relatedTarget ) ) {
				close_popups( $( e.relatedTarget ).parents( '.awf-terms-popup-item' ) );
			}
		} );

		$( document ).on( 'keydown', function( e ) {
			if( 'Escape' !== e.key ) { return; }

			var $focused_item = $( document.activeElement ).closest( '.awf-terms-popup-item.awf-terms-open' );

			close_popups( $() );
			if( $focused_item.length ) { $focused_item.children( '.awf-terms-toggle' ).trigger( 'focus' ); }
		} );
	};

	a_w_f.setup_terms_lists();

	$( document ).trigger( 'awf_after_setup' );

	function awf_search_filter_terms( $input ) {

		var $filter_containers = $input.closest( '.awf-filters-container' ).find( '.awf-filter-container' ).removeClass( 'awf-hidden' ).filter( ':visible' );
		var search = awf_normalize_search_text( $input.val() );

		if ( 0 < search.length ) {
			for( var i = ( $filter_containers.length - 1 ); i >= 0; i-- ) {
				var $row = $( $filter_containers[i] );
				var $label = $row.find( ' > label, > a > label' ).first();
				var label = $label.clone().children().remove().end().text();

				if( 0 >= label.length ) {
					label = $label.attr( 'data-badge-label' );
					if( typeof( label ) === 'undefined' ) { label = ''; }
				}

				if( awf_normalize_search_text( label ).indexOf( search ) === -1 ) { $row.addClass( 'awf-hidden' ); }
			}
		}
	}

	/**
	 * Accents-agnostic terms search: lowercase, accents removed (Greek tonos / dialytika, French accents etc), Greek final sigma as the regular sigma
	 *
	 * The characters are built with String.fromCharCode() to keep the file ASCII: combining diacritical marks
	 * U+0300 - U+036F (removed after the NFD normalization), final sigma U+03C2 replaced by sigma U+03C3.
	 *
	 * @since 1.8.5
	 */
	function awf_normalize_search_text( text ) {
		text = text.toLowerCase();

		if( 'function' === typeof text.normalize ) {
			text = text.normalize( 'NFD' ).replace( new RegExp( '[' + String.fromCharCode( 0x0300 ) + '-' + String.fromCharCode( 0x036f ) + ']', 'g' ), '' );
		}

		return text.split( String.fromCharCode( 0x03c2 ) ).join( String.fromCharCode( 0x03c3 ) );
	}

	function awf_register_reset_btns() {
		$( document ).on( 'click', '.awf-reset-btn', function() {
			var $reset_btn = $( this );
			var $preset_wrapper;

			if( $reset_btn.hasClass( 'awf-extra-reset-btn' ) ) {
				$preset_wrapper = a_w_f.preset_wrappers.filter( '.awf-ajax' ).first();
				if( 0 === $preset_wrapper.length ) { $preset_wrapper = a_w_f.preset_wrappers.first(); }

			} else {
				$preset_wrapper = $reset_btn.closest( '.awf-preset-wrapper' );
			}

			a_w_f.reset_all_filters( [] );
			a_w_f.apply_filters_reset( $preset_wrapper );
		});
	}
});