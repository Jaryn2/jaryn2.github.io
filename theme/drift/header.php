<!doctype html>
<html <?php language_attributes(); ?>><head>
<meta charset="<?php bloginfo('charset'); ?>">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#180931">
<?php if(!has_site_icon()): ?><link rel="icon" type="image/svg+xml" href="<?php echo esc_url(drift_asset('images/car.svg')); ?>"><?php endif; ?>
<?php wp_head(); ?></head>
<body <?php body_class(); ?>><?php wp_body_open(); ?>
<a class="skip" href="#main">Skip to content</a>
<?php if(!is_front_page()): ?>
<header class="wrap inner-head"><a class="word" href="<?php echo esc_url(home_url('/')); ?>"><?php echo esc_html(drift_profile('name')); ?></a>
<a href="<?php echo esc_url(home_url('/#projects')); ?>">All projects</a></header>
<?php endif; ?>
