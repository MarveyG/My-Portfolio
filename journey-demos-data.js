// Hotspots use percentages of the original screenshot, independent of device size and zoom.
// A target of "complete" ends the preview without changing any product data.
const action = (label, x, y, target, width = 9, height = 5) => ({label, x, y, target, width, height});

window.portfolioJourneys = {
  marves: {
    'seller-management': {
      title: 'Try the seller workspace',
      screens: [
        ['marves-latest-dashboard.webp', 'Seller dashboard', 'Review payouts, escrow, and recent orders.'],
        ['marves-latest-products.webp', 'Product inventory', 'Manage physical and digital listings.'],
        ['marves-latest-edit-product.webp', 'Product editor', 'Review pricing, delivery, and inventory.'],
        ['marves-latest-orders.webp', 'Order management', 'Track fulfillment and payment status.'],
        ['marves-latest-shipment.webp', 'Shipment details', 'Set up a courier or local rider shipment.']
      ],
      actions: {
        0: [action('Products', 6, 19, 1), action('View orders', 36, 29, 3)],
        1: [action('Edit product', 93.5, 21, 2, 4), action('Orders', 6, 23, 3)],
        2: [action('Save changes', 95.5, 2.5, 1, 6, 3)],
        3: [action('Mark shipped', 88, 21, 4)],
        4: [action('Confirm shipment', 60, 73, 'complete', 12)]
      }
    },
    'checkout-details': {
      title: 'Try the buyer checkout',
      screens: [
        ['marves-gallery-01.webp', 'Marketplace discovery', 'Explore the public marketplace.'],
        ['marves-gallery-02.webp', 'Marketplace catalogue', 'Browse and filter products.'],
        ['marves-gallery-03.webp', 'Public storefront', 'Explore a seller’s products.'],
        ['marves-product-detail.jpg', 'Product details', 'Review the product, its price, seller and purchase options.'],
        ['marves-latest-checkout-cart.webp', 'Checkout cart', 'Review items and fees before entering delivery details.'],
        ['marves-latest-checkout-delivery.webp', 'Delivery and total', 'Review the delivery quote and final payment amount.']
      ],
      actions: {
        0: [action('Browse', 73.6, 3, 1, 6, 4), action('View handwoven hat', 60.8, 26, 3, 19, 28)],
        1: [action('Marketplace home', 10, 3, 0, 10, 4)],
        2: [action('View product', 15, 60, 3, 21, 33), action('Back', 4, 10.5, 1, 6, 4)],
        3: [action('Visit store', 95.5, 21.5, 2, 7, 4), action('Buy now', 61.5, 77, 4, 21, 6), action('Add to cart', 84, 77, 4, 21, 6)],
        4: [action('Proceed to delivery', 69, 50.5, 5, 18, 5)],
        5: [action('Preview payment', 69, 50.5, 'complete', 18, 5)]
      }
    }
  },
  mindshift: {
    'client-journey': {
      actions: {
        0: [action('Assessments', 7, 15.3, 1, 13, 3)],
        1: [action('Start assessment', 56.5, 57, 2, 21, 4), action('View full progress', 73, 93.5, 5, 13, 4)],
        2: [action('Begin assessment', 50, 74.5, 3, 18, 5)],
        3: [action('Next — preview completed results', 72, 88.2, 4, 8, 4)],
        4: [action('Assessments', 9, 12.2, 1, 16, 3)],
        5: [action('View report', 86, 23, 4, 13, 4)]
      }
    },
    'coach-journey': {
      actions: {
        0: [action('Continue', 72.5, 70, 2, 28, 5)],
        1: [action('Continue', 50, 76.5, 2, 88, 6)],
        2: [action('Continue', 65, 86.2, 3, 11, 4)],
        3: [action('Continue', 89.5, 95.2, 4, 10, 3)],
        4: [action('Continue to dashboard', 60, 74, 5, 18, 5)],
        5: [action('View client', 94, 24.5, 8, 6, 4)],
        6: [action('Start next session', 85, 27.3, 7, 20, 4)],
        7: [action('Schedule session', 24, 94, 'complete', 12, 4)],
        8: [action('View full assessment', 26.5, 53.6, 6, 14, 3)]
      }
    },
    'admin-journey': {
      actions: {
        0: [action('New assessment', 72, 1.5, 1, 12, 2), action('Clients', 8, 12.3, 4, 14, 3)],
        1: [action('Continue to scoring', 86.4, 95.9, 6, 16, 3.5)],
        2: [action('Save weights', 66, 67.5, 6, 10, 3)],
        3: [action('Clients', 8, 20.8, 4, 13, 3)],
        4: [action('View full assessment', 26.5, 53.6, 5, 14, 3)],
        5: [action('Clients', 8, 16.6, 4, 13, 3)],
        6: [action('Customize domain weights', 87, 85.4, 2, 15, 4), action('Continue to preview', 89, 96, 7, 16, 3)],
        7: [action('Publish assessment', 88.5, 96, 8, 16, 3)],
        8: [action('Copy access link — demo', 31, 60.4, 'complete', 15, 4)]
      }
    }
  },
  vetlep: {
    'member-journey': {
      actions: {
        0: [action('Add member', 92, 8.4, 1, 12, 4), action('View member', 93, 35, 2, 5, 3)],
        1: [action('Create member — preview profile', 91.5, 95, 2, 13, 4)],
        2: [action('New loan', 73, 1.8, 3, 12, 2), action('Savings', 36.7, 11, 5, 10, 3)],
        3: [action('Next', 62, 92.3, 4, 22, 4)],
        4: [action('Approve and disburse — demo', 62, 91.5, 'complete', 23, 4)],
        5: [action('New savings', 92, 8.5, 6, 12, 5), action('View savings', 93.5, 38, 7, 5, 4)],
        6: [action('Confirm savings — demo', 92, 93.5, 7, 13, 5)],
        7: [action('Withdrawals', 7, 22.8, 8, 14, 3)],
        8: [action('Confirm withdrawal — demo', 92, 93, 'complete', 13, 5)]
      }
    },
    'admin-journey': {
      actions: {
        0: [action('Issues', 3.2, 6.8, 2, 7, 2.5)],
        1: [action('Select branch', 15.5, 44, 0, 20, 18)],
        2: [action('Filter issues', 96.8, 19.3, 3, 4, 3), action('View issue', 90.2, 43.6, 4, 5, 3)],
        3: [action('Confirm filters', 92, 39, 2, 11, 4), action('Escalate issue', 95.5, 53.5, 5, 7, 3)],
        4: [action('Issues', 11, 14, 2, 18, 3)],
        5: [action('Cancel escalation', 51, 89, 2, 48, 4)],
        6: [action('Confirm recovery action — demo', 86, 88, 'complete', 21, 6)],
        7: [action('Confirm recovery action — demo', 86, 63, 'complete', 21, 6)],
        8: []
      }
    },
    'business-administration': {
      actions: {
        0: [action('Add customer', 92, 5, 1, 14, 3)],
        1: [action('Customers', 4.5, 37, 0, 9, 3)],
        2: [action('General settings', 64, 8.5, 4, 20, 3)],
        3: [action('Edit profile', 92.5, 38, 5, 6, 4)],
        4: [action('Reports and analytics', 8, 27.6, 7, 14, 3)],
        5: [action('Save changes — demo', 90, 94, 3, 12, 4)],
        6: [action('Reports and analytics', 8, 37, 7, 14, 3)],
        7: [action('Customers', 8, 25, 0, 12, 3)]
      }
    }
  },
  xparience: {
    'mobile-onboarding': {
      actions: {
        0: [action('Next', 50, 96, 1, 90, 2.5)],
        1: [action('Next', 50, 96.5, 2, 90, 2.5)],
        2: [action('Next — preview completed quiz', 50, 76, 3, 92, 6)],
        3: [action('Review quiz response', 54, 32, 2, 75, 5)],
        4: [action('Find suggestions — demo', 50, 92, 'complete', 88, 4)],
        5: [action('Review compatibility', 50, 29.5, 6, 85, 7)],
        6: [action('Food Adventures', 50, 30, 2, 85, 6)]
      }
    },
    'mobile-conversation': {
      actions: {
        0: [action('Use conversation suggestion — demo', 84, 46.5, 'complete', 14, 4)],
        1: [action('Use rewrite — demo', 74, 94.5, 'complete', 44, 5)],
        2: [action('Continue', 50, 93, 3, 92, 6)],
        3: [action('View date suggestion', 50, 73, 2, 86, 5), action('Conversation menu', 93, 8, 4, 8, 6)],
        4: [action('Block', 56, 32, 6, 36, 7), action('Report', 56, 40, 5, 36, 7)],
        5: [action('Report — demo', 72, 18, 'complete', 47, 7)],
        6: [action('Block user — demo', 50, 70, 7, 76, 6)],
        7: [action('Undo', 50, 68.5, 8, 76, 6)],
        8: [action('Conversation menu', 93, 8, 4, 8, 6)]
      }
    },
    'mobile-dates': {
      actions: {
        0: [action('Movie date', 26, 54.5, 1, 39, 16), action('Plan a meal', 75, 54.5, 5, 39, 16), action('Game date', 26, 77, 2, 39, 16), action('Shop together', 75, 77, 12, 39, 16)],
        1: [action('Choose movie platform — demo', 50, 84, 'complete', 91, 6)],
        2: [action('Continue', 50, 84, 3, 92, 6)],
        3: [action('Continue', 50, 92, 4, 92, 6)],
        4: [action('Open game', 50, 83, 14, 92, 6)],
        5: [action('AI recipe suggestion', 72, 62, 6, 43, 13), action('Limited ingredients', 26, 77, 8, 42, 13)],
        6: [action('Suggest recipes', 50, 96, 7, 90, 4)],
        7: [action('View first recipe', 50, 21, 16, 90, 10)],
        8: [action('Continue', 50, 95, 9, 88, 5)],
        9: [action('Find meals', 50, 96, 17, 90, 4)],
        10: [action('Start cooking together — demo', 50, 96, 'complete', 90, 4)],
        11: [action('Send date plan — preview preparation', 50, 92.5, 10, 91, 4)],
        12: [action('Share', 84, 94, 13, 19, 4)],
        13: [action('View shared item', 50, 90, 12, 92, 5)],
        14: [action('End virtual date', 43, 83, 15, 90, 8)],
        15: [action('End virtual date — demo', 50, 58, 'complete', 78, 6), action('Keep playing', 50, 66.5, 14, 78, 6)],
        16: [action('Use this recipe', 50, 96.5, 11, 90, 4)],
        17: [action('View pantry recipe', 50, 21, 18, 90, 10)],
        18: [action('Choose pantry recipe', 50, 96.5, 11, 90, 4)]
      }
    },
    'mobile-community': {
      actions: {
        0: [action('Events', 74, 16.5, 1, 45, 5)],
        1: [action('View event details', 50, 19, 2, 90, 12)],
        2: [action('Change RSVP — demo', 79, 95, 'complete', 35, 5)],
        3: [action('View event', 50, 85, 2, 92, 5)],
        4: [action('Well-being assessment', 75, 42, 5, 38, 15), action('Book dating coach', 28, 42, 6, 38, 15)],
        5: [action('Take assessment — demo', 50, 90, 'complete', 90, 5)],
        6: [action('Explore dating coaches — demo', 50, 90, 'complete', 90, 5)],
        7: [action('Open event notification', 50, 57, 3, 90, 12)]
      }
    },
    'admin-operations': {
      actions: {
        0: [action('Sign in — demo', 77, 69, 1, 30, 5)],
        1: [action('Users', 7, 12.6, 2, 14, 3), action('Reports and safety', 7, 33.5, 8, 15, 3)],
        2: [action('View user record', 35, 73.5, 3, 22, 5), action('Verification', 9, 18.6, 4, 16, 3)],
        3: [action('Re-verify identity', 86, 84, 4, 24, 5)],
        4: [action('Matches', 9, 20, 5, 15, 3)],
        5: [action('Inspect match', 90, 82.8, 6, 5, 3), action('Conversations', 9, 22.8, 7, 16, 3)],
        6: [action('Close match detail', 97.5, 5, 5, 4, 4)],
        7: [action('Reports and safety', 10, 44.2, 8, 17, 3)],
        8: [action('Review report', 92.5, 62.6, 9, 7, 3)],
        9: [action('Close report detail', 97, 4, 8, 4, 3)]
      }
    },
    'admin-experiences': {
      actions: {
        0: [action('Virtual dates', 8, 21.4, 1, 15, 3)],
        1: [action('Physical date suggestions', 9, 23.2, 2, 18, 3)],
        2: [action('Community', 9, 27, 3, 16, 3)],
        3: [],
        4: [action('Post content — demo', 75, 12, 'complete', 13, 4)],
        5: [action('Community settings', 14, 51.5, 6, 16, 4)],
        6: [action('Save community settings — demo', 81, 79, 'complete', 20, 5)]
      }
    },
    'admin-wellbeing': {
      actions: {
        0: [action('Assessments', 37.4, 17, 1, 14, 3), action('Dating coach', 45.2, 17, 4, 13, 3)],
        1: [action('Add question', 46, 87, 2, 31, 4), action('Preview assessment', 78, 12.5, 3, 17, 5)],
        2: [action('Save question — demo', 66, 75, 1, 12, 5)],
        3: [action('Close preview', 80, 10.8, 1, 4, 4)],
        4: [action('Add new coach', 85, 83, 5, 22, 4), action('Manage availability', 85, 88, 6, 22, 4)],
        5: [action('Close coach form', 69, 13.5, 4, 4, 4)],
        6: [action('Save changes — demo', 93, 94, 4, 12, 5)]
      }
    },
    'admin-governance': {
      actions: {
        0: [action('Subscriptions', 8, 28.5, 1, 16, 3)],
        1: [action('Payments', 9, 32.6, 2, 17, 3)],
        2: [action('Inspect transaction', 94, 67, 3, 5, 3)],
        3: [action('Close payment detail', 97.5, 3, 2, 4, 3)],
        4: [action('Create admin account — demo', 23, 86, 'complete', 34, 5)],
        5: [action('Activate account — demo', 50, 83, 'complete', 34, 5)],
        6: [action('Invite admin', 86, 23, 5, 12, 5), action('Permissions', 14, 40.5, 7, 15, 3)],
        7: [action('Security', 13, 28, 8, 14, 3), action('Audit logs', 14, 44, 9, 15, 3)],
        8: [action('Audit logs', 14, 44, 9, 15, 3)],
        9: [action('Team and roles', 14, 37, 6, 15, 3)]
      }
    }
  }
};
