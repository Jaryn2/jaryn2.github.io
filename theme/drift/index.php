<?php get_header(); ?>
<main id="main" class="wrap case">
<?php if(!have_posts()): ?>
<h1>Page unavailable</h1><p><a href="<?php echo esc_url(home_url('/')); ?>">Return to the portfolio</a></p>
<?php endif; while(have_posts()): the_post(); ?>
<article><h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1>
<div class="study"><?php if(is_singular())the_content();else the_excerpt(); ?></div></article>
<?php endwhile;the_posts_navigation(); ?>
</main><?php get_footer(); ?>
