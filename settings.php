<?php
defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    $settings->add(new admin_setting_configtext(
        'mod_pinnwand/adminmaxstudent',
        get_string('adminmaxstudent', 'pinnwand'),
        get_string('adminmaxstudent_desc', 'pinnwand'),
        0,
        PARAM_INT
    ));
    $settings->add(new admin_setting_configtext(
        'mod_pinnwand/adminmaxteacher',
        get_string('adminmaxteacher', 'pinnwand'),
        get_string('adminmaxteacher_desc', 'pinnwand'),
        20,
        PARAM_INT
    ));
    // Tag/Nacht der Bedienoberfläche (0.178.0); jede Person kann es in den Optionen der Pinnwand für sich ändern
    $settings->add(new admin_setting_configselect(
        'mod_pinnwand/theme',
        get_string('ui_theme_setting', 'pinnwand'),
        get_string('ui_theme_setting_desc', 'pinnwand'),
        'dark',
        [
            'dark' => get_string('ui_theme_dark', 'pinnwand'),
            'light' => get_string('ui_theme_light', 'pinnwand'),
            'auto' => get_string('ui_theme_auto', 'pinnwand'),
        ]
    ));
}
