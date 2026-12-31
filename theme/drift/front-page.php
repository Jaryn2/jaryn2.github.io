<?php get_header(); ?>
<header class="road" id="home">
<canvas id="drive" aria-hidden="true"></canvas>
<div class="social-bar">
<?php get_template_part('socials'); ?>
</div>
<div class="identity">
<p><?php echo esc_html(drift_profile('role')); ?></p>
<h1><?php echo esc_html(drift_profile('name')); ?></h1>
<nav aria-label="Portfolio">
<a href="/engineering/">Recruiter view</a>
<?php if(has_nav_menu('hero')){wp_nav_menu(['theme_location'=>'hero','container'=>false,'depth'=>1]);}else{ ?>
<a href="#about">About</a><a href="#projects">Projects</a><a href="#skills">Skills</a><a href="<?php echo esc_url(drift_profile('resume')); ?>" target="_blank" rel="noopener">Résumé <?php echo drift_arrow(); ?></a>
<?php } ?>
</nav>
</div>
<div class="dashboard">
<span class="place"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22Q4 13 4 9a8 8 0 1 1 16 0q0 4-8 13Z"/><circle cx="12" cy="9" r="2.6"/></svg><?php echo esc_html(drift_profile('location')); ?></span>
<a href="#projects" class="scroll">View projects <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 6 7 6 7-6M5 12l7 6 7-6"/></svg></a>
<button id="pause" type="button" hidden><svg viewBox="0 0 20 20" aria-hidden="true"><path class="bars" d="M6 4v12M14 4v12"/><path class="play" d="M5 3 16 10 5 17Z"/></svg></button>
</div>
</header>
<main id="main" class="wrap">
<section id="projects" class="block">
<div class="lead"><h2>Selected projects<span>.</span></h2></div>
<div class="cards">
<?php $lab_results=['pagesprout'=>['Recovery and range checks','5,000 insertions'],'queueharbor'=>['Three-worker test','200 results verified'],'kernel-sketch'=>['Interactive experiments','5 operating systems labs']];
$projects=new WP_Query(['post_type'=>'drift_project','post_status'=>'publish','posts_per_page'=>-1,'orderby'=>['menu_order'=>'ASC','date'=>'DESC']]);
while($projects->have_posts()): $projects->the_post(); ?>
<article class="project">
<a class="art" href="<?php the_permalink(); ?>" tabindex="-1" aria-hidden="true"><?php drift_project_art(); ?></a>
<div class="copy"><h3><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
<p><?php echo esc_html(get_the_excerpt()); ?></p>
<?php drift_tags(get_post_meta(get_the_ID(),'_drift_stack',true)); ?>
<div class="actions"><a class="primary" href="<?php the_permalink(); ?>">View project <span aria-hidden="true">→</span></a><?php if(get_post_field('post_name',get_the_ID())==='tilekin'): ?><a class="out" href="<?php echo esc_url(get_permalink().'#integrations'); ?>">MCP &amp; API <span aria-hidden="true">→</span></a><?php endif; drift_links(); ?></div>
<?php if(get_post_field('post_name',get_the_ID())==='tilekin-desktop'): ?>
<a class="result-link" href="<?php echo esc_url(get_permalink().'#release'); ?>"><span>Pixel comparison</span><strong>1,066 sheets matched</strong></a>
<?php elseif(isset($lab_results[get_post_field('post_name',get_the_ID())])): ?>
<?php $lab=$lab_results[get_post_field('post_name',get_the_ID())]; ?>
<a class="result-link" href="<?php echo esc_url(get_permalink().'#checking'); ?>"><span><?php echo esc_html($lab[0]); ?></span><strong><?php echo esc_html($lab[1]); ?></strong></a>
<?php elseif($result=drift_benchmark()): ?>
<a class="result-link" href="<?php echo esc_url(get_permalink().'#performance'); ?>"><span><?php echo esc_html($result['task']); ?></span><strong><?php echo esc_html($result['before'].' → '.$result['after']); ?></strong></a>
<?php endif; ?>
</div></article>
<?php endwhile;wp_reset_postdata();
if(!$projects->post_count): ?>
<p><a href="https://jarynweinel.com/#projects">Visit my project archive <?php echo drift_arrow(); ?></a></p>
<?php endif; ?>
</div></section>
<section id="about" class="block split">
<div><h2>About me<span>.</span></h2><p class="edu"><?php echo esc_html(drift_profile('education')); ?></p><a class="primary" href="<?php echo esc_url(drift_profile('resume')); ?>" target="_blank" rel="noopener">View résumé <?php echo drift_arrow(); ?></a></div>
<div><?php foreach(['bio','story','history'] as $field): ?><p><?php echo esc_html(drift_profile($field)); ?></p><?php endforeach; ?></div>
</section>
<section id="skills" class="block split">
<h2>Skills<span>.</span></h2>
<div><?php foreach(['web'=>'Web development','backend'=>'Backend','desktop'=>'Desktop development','tools'=>'Data & tools'] as $key=>$title): ?>
<h3><?php echo esc_html($title); ?></h3><?php drift_tags(drift_profile($key)); endforeach; ?></div>
</section>
</main>
<?php get_footer(); ?>
