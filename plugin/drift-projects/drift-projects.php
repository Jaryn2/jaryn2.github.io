<?php
/**
 * Plugin Name: Drift Projects
 * Description: Publish case studies with demos, source links and technology lists. Includes an optional import under Projects.
 * Version: 1.1.0
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
namespace Jaryn\Projects;

defined('ABSPATH') || exit;

function register(): void {
    register_post_type('drift_project', [
        'labels' => [
            'name' => 'Projects', 'singular_name' => 'Project', 'add_new_item' => 'Add project',
            'edit_item' => 'Edit project', 'all_items' => 'All projects', 'view_item' => 'View project',
            'not_found' => 'No projects yet. Use Projects → Import portfolio to load the original projects.'
        ],
        'public' => true, 'show_in_rest' => true, 'menu_icon' => 'dashicons-portfolio',
        'supports' => ['title','editor','excerpt','thumbnail','revisions','page-attributes'],
        'rewrite' => ['slug'=>'projects','with_front'=>false],
    ]);
}
add_action('init', __NAMESPACE__ . '\\register');
register_activation_hook(__FILE__, function(){register();flush_rewrite_rules(false);});
register_deactivation_hook(__FILE__, function(){unregister_post_type('drift_project');flush_rewrite_rules(false);});

function fields(): array {
    return ['stack'=>'Technologies, separated by commas','demo'=>'Live demo URL','repo'=>'Source repository URL'];
}
add_action('add_meta_boxes_drift_project', function(){
    add_meta_box('drift_details','Project links and tools', function($post){
        wp_nonce_field('drift_save','drift_nonce');
        echo '<p>The home page uses your excerpt, featured image and page order. Lower order numbers appear first.</p>';
        foreach(fields() as $key=>$label){
            printf('<p><label for="drift_%1$s">%2$s</label><input class="widefat" type="%3$s" name="drift_%1$s" id="drift_%1$s" value="%4$s"></p>',
                esc_attr($key),esc_html($label),$key==='stack'?'text':'url',esc_attr(get_post_meta($post->ID,'_drift_'.$key,true)));
        }
    }, 'drift_project','normal','high');
});
add_action('save_post_drift_project', function($id){
    if (wp_is_post_autosave($id) || wp_is_post_revision($id) || !current_user_can('edit_post',$id)) return;
    if (!isset($_POST['drift_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['drift_nonce'])),'drift_save')) return;
    foreach(fields() as $key=>$label){
        $value=$_POST['drift_'.$key]??null;
        if(!is_string($value)) continue;
        $value=wp_unslash($value);
        update_post_meta($id,'_drift_'.$key,$key==='stack'?sanitize_text_field($value):esc_url_raw($value,['https','http']));
    }
});

// Keep the source HTML portable while serving bundled screenshots and captions locally.
add_filter('the_content',function($html){
    if(get_post_type()!=='drift_project')return $html;
    return preg_replace_callback('~https://(?:jaryn2\.github\.io/assets|jarynweinel\.com/drift/media)/([a-zA-Z0-9_/-]+\.(?:png|mp4|vtt|json))~',
        static function($matches){
            $rel='media/'.$matches[1];
            return is_file(__DIR__.'/'.$rel)?esc_url(plugins_url($rel,__FILE__)):$matches[0];
        },$html);
},8);

function import_projects(): int {
    $projects=json_decode(file_get_contents(__DIR__.'/projects.json'),true,512,JSON_THROW_ON_ERROR);
    $count=0;
    foreach($projects as $i=>$p){
        if(get_page_by_path($p['slug'],OBJECT,'drift_project')) continue;
        $id=wp_insert_post(wp_slash([
            'post_type'=>'drift_project','post_status'=>'publish','post_title'=>$p['name'],
            'post_name'=>$p['slug'],'post_excerpt'=>$p['description'],'post_content'=>$p['content'],
            'menu_order'=>(int) ($p['order'] ?? ($i+1)*10),
        ]),true);
        if(is_wp_error($id))wp_die(esc_html($id->get_error_message()));
        foreach(fields() as $key=>$label)update_post_meta($id,'_drift_'.$key,$p[$key]);
        $count++;
    }
    return $count;
}
add_action('admin_menu',function(){
    add_submenu_page('edit.php?post_type=drift_project','Import portfolio','Import portfolio','manage_options','drift-import',function(){
        if(!current_user_can('manage_options'))return;
        echo '<div class="wrap"><h1>Import portfolio</h1>';
        if(isset($_POST['drift_import'])){
            check_admin_referer('drift_import');
            printf('<div class="notice notice-success"><p>Published %d new projects.</p></div>',import_projects());
        }
        echo '<p>Publish Jaryn’s case studies. Existing projects with the same slugs are skipped.</p><form method="post">';
        wp_nonce_field('drift_import');
        submit_button('Import and publish projects','primary','drift_import');
        echo '</form></div>';
    });
});
