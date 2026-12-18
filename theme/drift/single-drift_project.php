<?php get_header();the_post(); ?>
<main class="wrap case" id="main">
<header class="intro">
<h1><?php the_title(); ?><span>.</span></h1>
<p><?php echo esc_html(get_the_excerpt()); ?></p>
<?php drift_tags(get_post_meta(get_the_ID(),'_drift_stack',true)); ?>
<div class="actions"><?php drift_links(); ?></div>
</header>
<div class="study"><?php the_content(); ?></div>
<a class="primary" href="<?php echo esc_url(home_url('/#projects')); ?>">← All projects</a>
</main><?php get_footer(); ?>
