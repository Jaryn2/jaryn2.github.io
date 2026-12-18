<footer class="end" id="contact"><div class="wrap">
<h2>Get in touch<span>.</span></h2>
<a class="email" href="mailto:<?php echo esc_attr(drift_profile('email')); ?>"><?php echo esc_html(drift_profile('email')); ?> <?php echo drift_arrow(); ?></a>
<div class="bottom">
<div><?php foreach(['github'=>'GitHub','linkedin'=>'LinkedIn'] as $id=>$label): if(drift_profile($id)): ?>
<a href="<?php echo esc_url(drift_profile($id)); ?>"><?php echo esc_html($label); ?></a>
<?php endif; endforeach; ?></div>
<a href="<?php echo esc_url(is_front_page()?'#home':home_url('/')); ?>"><?php echo is_front_page()?'Back to top ↑':'Home'; ?></a>
</div></div></footer>
<?php wp_footer(); ?></body></html>
