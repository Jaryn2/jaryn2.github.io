<?php
defined('ABSPATH') || exit;
add_action('after_setup_theme', function(){
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('html5',['search-form','gallery','caption','style','script','navigation-widgets']);
    register_nav_menus(['hero'=>'Drift navigation']);
});
function drift_asset($file){
    return get_theme_file_uri('assets/'.$file);
}
function drift_defaults(){
    return [
        'name'=>'Jaryn Weinel',
        'role'=>'Software engineering student',
        'location'=>'Jasper, Indiana',
        'email'=>'jaryn04@gmail.com',
        'github'=>'https://github.com/Jaryn2',
        'linkedin'=>'https://www.linkedin.com/in/jaryn-weinel-1b5405306/',
        'resume'=>'',
        'bio'=>'I’m a computer science senior at the University of Southern Indiana. My focus is software engineering, and I’m minoring in computer information systems. I’m looking for a software engineering internship and open to relocating nationwide.',
        'story'=>'Some of my favorite projects start with work I’ve done away from the keyboard. Picking orders at Frito-Lay led me to build Stockroom. At DUCO Resale, I co-own the business and maintain our online store.',
        'education'=>'University of Southern Indiana · B.S. Computer Science · Expected December 2027',
        'history'=>'I studied at Purdue from 2023 to 2025 and competed in track and cross country at both Purdue and USI.',
        'web'=>'WordPress, HTML, CSS, JavaScript, TypeScript, React, Next.js',
        'backend'=>'PHP, Java, Python, C#, Spring Boot, FastAPI, ASP.NET Core, REST APIs, MCP',
        'tools'=>'SQL, PostgreSQL, PostGIS, Git, GitHub Actions, Docker, Unity',
        'desktop'=>'Rust, Tauri, WebAssembly, wgpu'
    ];
}
function drift_profile($key){
    $value=get_theme_mod('drift_'.$key,drift_defaults()[$key]??'');
    if($key==='resume' && !$value)return drift_asset('Jaryn-Weinel-Resume.pdf');
    return $value;
}
add_action('customize_register', function($customize){
    $customize->add_section('drift_profile',['title'=>'Portfolio details','priority'=>21]);
    foreach(drift_defaults() as $key=>$default){
        $url=in_array($key,['github','linkedin','resume'],true);
        $type=$url?'url':($key==='email'?'email':(in_array($key,['bio','story','education','history','web','backend','tools'],true)?'textarea':'text'));
        $id='drift_'.$key;
        $customize->add_setting($id,['default'=>$default,'sanitize_callback'=>$url?'esc_url_raw':($type==='email'?'sanitize_email':'sanitize_textarea_field')]);
        $customize->add_control($id,['type'=>$type,'section'=>'drift_profile','label'=>ucfirst($key),'description'=>$key==='resume'?'Paste a PDF URL from Media or leave blank for the included résumé.':'']);
    }
});
add_action('wp_enqueue_scripts',function(){
    wp_enqueue_style('drift',get_stylesheet_uri(),[],filemtime(get_theme_file_path('style.css')));
    if(is_front_page())wp_enqueue_script('drift',drift_asset('drive.js'),[],filemtime(get_theme_file_path('assets/drive.js')),['strategy'=>'defer','in_footer'=>true]);
});
function drift_title(){
    return drift_profile('name').' · '.drift_profile('role');
}
add_filter('pre_get_document_title',function($title){
    if(is_front_page())return drift_title();
    return is_singular('drift_project')?get_the_title().' · '.drift_profile('name'):$title;
});
add_action('wp_head',function(){
    $home=is_front_page();
    if(!$home && !is_singular('drift_project'))return;
    $url=$home?home_url('/'):get_permalink();
    $description=wp_trim_words(wp_strip_all_tags($home?drift_profile('bio'):get_the_excerpt()),32,'…');
    $pic=has_post_thumbnail()&&!$home?get_the_post_thumbnail_url(null,'large'):drift_asset('images/cover.png');
    if(!$home && !has_post_thumbnail() && get_post_field('post_name',get_the_ID())==='tilekin-desktop')$pic=drift_asset('images/tilekin-desktop.png');
    if($home&&!is_singular())echo '<link rel="canonical" href="'.esc_url($url).'">'.PHP_EOL;
    echo '<meta name="description" content="'.esc_attr($description).'">'.PHP_EOL;
    foreach(['title'=>wp_get_document_title(),'type'=>'website','url'=>$url,'description'=>$description,'image'=>$pic] as $key=>$value)
        printf('<meta property="og:%s" content="%s">'.PHP_EOL,esc_attr($key),esc_attr($value));
    $person=['@type'=>'Person','name'=>drift_profile('name'),'url'=>home_url('/'),'sameAs'=>array_values(array_filter([drift_profile('github'),drift_profile('linkedin')]))];
    $entity=['@context'=>'https://schema.org','@type'=>$home?'ProfilePage':'CreativeWork','name'=>wp_get_document_title(),'url'=>$url,($home?'mainEntity':'author')=>$person,'description'=>$description];
    echo '<script type="application/ld+json">'.wp_json_encode($entity,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT).'</script>';
},5);
function drift_tags($text){
    echo '<ul class="tags">';
    foreach(array_filter(array_map('trim',explode(',',$text))) as $tag)echo '<li>'.esc_html($tag).'</li>';
    echo '</ul>';
}
function drift_links(){
    foreach(['demo'=>'Try demo','repo'=>'Source code'] as $k=>$label){
        $link=get_post_meta(get_the_ID(),'_drift_'.$k,true);
        if($link)printf('<a class="out" href="%s" target="_blank" rel="noopener">%s %s</a>',esc_url($link),esc_html($label),drift_arrow());
    }
}
function drift_arrow(){
    return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
}
function drift_benchmark(){
    static $results;
    if(!isset($results)){
        $results=json_decode(file_get_contents(get_theme_file_path('benchmarks.json')),true);
    }
    return $results[get_post_field('post_name',get_the_ID())] ?? null;
}

function drift_project_art(){
    $slug=get_post_field('post_name',get_the_ID());
    if(has_post_thumbnail()){the_post_thumbnail('large',['loading'=>'lazy']);return;}
    if($slug==='usi-pathfinder'){
        echo '<img loading="lazy" width="640" height="360" src="'.esc_url(drift_asset('images/usi-pathfinder.svg')).'" alt="">';
        return;
    }
    $name=in_array($slug,['pagesprout','queueharbor','kernel-sketch','drift','fiberscout','import-desk','localdictation','stockroom','source-notes','tilekin','tilekin-desktop'],true)?$slug:'cover';
    echo '<img loading="lazy" width="640" height="360" src="'.esc_url(drift_asset('images/'.$name.'.png')).'" alt="">';
}
