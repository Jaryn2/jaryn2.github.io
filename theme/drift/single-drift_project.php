<?php get_header();the_post(); ?>
<main class="wrap case" id="main">
<header class="intro">
<h1><?php the_title(); ?><span>.</span></h1>
<p><?php echo esc_html(get_the_excerpt()); ?></p>
<?php drift_tags(get_post_meta(get_the_ID(),'_drift_stack',true)); ?>
<div class="actions"><?php drift_links(); if(get_post_field('post_name',get_the_ID())==='fiberscout'): ?><a class="out" href="/projects/fiberscout/demo/route/">Plan a survey →</a><?php endif; ?></div>
</header>
<div class="study">
<?php if(get_post_field('post_name',get_the_ID())==='tilekin')get_template_part('tilekin-integrations'); ?>
<?php if($result=drift_benchmark()): ?>
<section class="timing" id="performance" aria-labelledby="timing-title">
<span class="label">Local benchmark</span>
<h2 id="timing-title"><?php echo esc_html($result['title']); ?></h2>
<div class="task"><?php echo esc_html($result['task']); ?></div>
<div class="pair"><span><?php echo esc_html($result['before']); ?></span><b aria-label="to">→</b><strong><?php echo esc_html($result['after']); ?></strong></div>
<p><?php echo esc_html($result['explanation']); ?></p>
<p class="method"><?php echo esc_html($result['method']); ?> <a href="<?php echo esc_url($result['notes']); ?>">How I tested it</a></p>
</section>
<?php endif; ?>
<?php the_content(); ?>
</div>
<a class="primary" href="<?php echo esc_url(home_url('/#projects')); ?>">← All projects</a>
</main><?php get_footer(); ?>
