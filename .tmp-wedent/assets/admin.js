// function downloadFile(url) {
//     window.open(url,'_blank');
// }
function desableLink() {
    event.preventDefault();
}

function timePicker() {
    $('input.timepicker').timepicker({
        timeFormat: 'HH:mm',
        dropdown: false,
        dynamic: false,
    });
}

function showForm(showId, url = false) {
    event.preventDefault();
    $('#' + showId).transition('hide');
    if (url) {
        retriveData(url, showId, showId + '-dimmer');
    }
    $('#' + showId).transition('browse right');
}

function showFormTab(showId, tabDetail, dataChange, url = false) {
    event.preventDefault();
    $('#' + showId).transition('hide');
    for (let i = 0; i < dataChange.length; i++) {
        $('#' + dataChange[i][0]).val(dataChange[i][1]);
    }
    let tab_heades = document.querySelectorAll('#' + tabDetail[0] + '>.item');
    for (let j = 0; j < tab_heades.length; j++) {
        let dataTab = tab_heades[j].getAttribute('data-tab');
        if (dataTab == tabDetail[1]) {
            tab_heades[j].classList.add('active');
        } else {
            if (tab_heades[j].classList.contains('active')) {
                tab_heades[j].classList.remove('active');
            }
        }
    }
    console.log(tab_heades);
    $('#' + tabDetail[0]).tab('change tab', tabDetail[1]);
    if (url) {
        retriveData(url, showId, showId + '-dimmer');
    }
    $('#' + showId).transition('browse right');
}

function shapeInHover(className) {
    let items = document.querySelectorAll('.' + className);
    for (let i = 0; i < items.length; i++) {
        let id = items[i].id;

        document.querySelector('#' + id).addEventListener('click', function() {
            $('#' + id).shape('flip right');
        });
        // document.querySelector('#'+id).addEventListener('mouseleave',function () {
        //     $('#'+id).shape('flip left');
        // });
    }
}

function setProductPrice(e, price, count) {

    var input_price = $(e).closest('#product_field').next('div').find('input')
    var input_count = $(e).closest('#product_field').next('div').next('div').find('input')
    var input_lable = $(e).closest('#product_field').next('div').next('div').find('label')

    input_price.attr('value', (Number(price)).toLocaleString());
    
    input_count.attr('value', 1);
    input_count.attr('max', count);
    input_lable.text('مقدار مجاز که میتوانید وارد کنید :'+count);
    input_lable.css("color", "red");
    input_lable.css("font-size", "15px");
}

function setProductLable(e,unit_mas) 
{
    var input_lablea = $(e).closest('#product_field').next('div').find('label')
    input_lablea.text('مقدار : '+unit_mas);
    input_lablea.css("font-size", "14px");
}

function setProductLable2(e,inventory,unit_mas) 
{
    var input_lablea = $(e).closest('#product_field').next('div').next('div').find('label')
    input_lablea.text('مقدار : '+inventory +' '+unit_mas);
    input_lablea.css("font-size", "14px");
}



function addFields(itemId, containerId) {
    var item = document.querySelector('#' + itemId);

    var item = $("#" + itemId).clone();
    item.css('opacity', '1');
    item.css('display', '');
    item.addClass('ajax-delete-item');
    item.attr('id', '');
    item.find('.price-index').val("");
    item.appendTo("#" + containerId);

    $('.ui.dropdown').dropdown({
        fullTextSearch: true,
        allowAdditions: true,
        message: {
            noResults: 'نتیجه ای یافت نشد'
        }
    });
}


function calculateScaleBasedOnFontSize(fontFactorSize) {
    let fontSize = parseFloat(fontFactorSize);
    console.log(fontSize);
    if (fontSize >= 10 && fontSize <= 13) {
        return 0.94;
    } else if (fontSize === 14) {
        return 0.92;
    } else if (fontSize === 15) {
        return 0.91;
    } else if (fontSize === 16) {
        return 0.89;
    } else {
        return 1;
    }
}

function printFactors(tableContainerId, showClass, hideClass, header = null, cssList, label = null, fontFactorSize = '12px') {
    const scale = calculateScaleBasedOnFontSize(fontFactorSize);

    $('#' + tableContainerId).printThis({
        // header:'<h1>لیست فاکتور های  درخواستی</h1>',
        // footer:'<h5 class="ui centered">سیستم هوشمند چاپ آنلاین</h5>',
        debug: false, // show the iframe for debugging
        importCSS: true, // import parent page css
        importStyle: true, // import style tags
        printContainer: true, // print outer container/$.selector
        loadCSS: [
            "admin-assets/style/forms.css",
        ],

        // path to additional css file - use an array [] for multiple
        // pageTitle:null,
        // add title to print page
        removeInline: false, // remove inline styles from print elements
        removeInlineSelector: "*", // custom selectors to filter inline styles. removeInline must be true
        printDelay: 500, // variable print delay
        header: (header ? header : '') +
            '<style>' +
            '* { font-size: ' + fontFactorSize + ' !important; }' +
            '@page { size: A4; margin: 0.2cm; }' +
            'body { margin: 0; padding: 0; direction: rtl; display: flex; justify-content: end;  height: 100vh; }' +
            'table { transform: scale(' + scale + '); transform-origin: center; width: calc(100% / ' + scale + '); }' +
            'table { width: 100%; table-layout: auto; border-collapse: collapse; }' +
            'th, td { padding: 6px; text-align: center; word-wrap: break-word; font-size: ' + fontFactorSize + '; }' +
            '</style>',

        // footer: null,               // postfix to html
        base: false, // preserve the BASE tag or accept a string for the URL
        formValues: true, // preserve input/form values
        canvas: false, // copy canvas content
        doctypeString: '...', // enter a different doctype for older markup
        removeScripts: false, // remove script tags from print content
        copyTagClasses: true, // copy classes from the html & body tag
        beforePrintEvent: null, // function for printEvent in iframe
        beforePrint: function() {
            if (showClass) {
                $('.' + showClass).show();
            }
            if (hideClass) {
                $('.' + hideClass).hide();
            }
        }, // function called before iframe is filled
        afterPrint: function() {
            if (showClass) {
                $('.' + showClass).hide();
            }

            if (hideClass) {
                $('.' + hideClass).show();
            }
        } // function called before iframe is removed
    });
}

function printFactorsAll(tableContainerClass, showClass, hideClass, header = null, cssList, label = null, fontFactorSize = '12px') {
    const scale = calculateScaleBasedOnFontSize(fontFactorSize);

    let printContent = '';
    $('.' + tableContainerClass).each(function(index) {
        printContent += '<div class="print-page">' + $(this).html() + '</div>';
    });

    $('<div/>', {
        html: printContent
    }).printThis({
        importCSS: true,
        importStyle: true,
        printContainer: true,
        loadCSS: [
            "admin-assets/style/forms.css",
        ],
        removeInline: false,
        removeInlineSelector: "*",
        printDelay: 500,
        header: (header ? header : '') +
            '<style>' +
            '* { font-size: ' + fontFactorSize + ' !important; }' +
            '@page { size: A4; margin: 0.2cm; }' +
            'body { margin: 0; padding: 0; direction: rtl; display: flex; flex-direction: column; align-items: center; }' +
            '.print-page { page-break-after: always; padding: 10px; width: 100%; }' +
            'table { transform: scale(' + scale + '); transform-origin: center; width: 100%; border-collapse: collapse; }' +
            'th, td { padding: 5px; text-align: center; word-wrap: break-word; font-size: ' + fontFactorSize + '; }' +
            '</style>',
        base: false,
        formValues: true,
        canvas: false,
        doctypeString: '<!DOCTYPE html>',
        removeScripts: false,
        copyTagClasses: true,
        beforePrint: function() {
            if (showClass) $('.' + showClass).show();
            if (hideClass) $('.' + hideClass).hide();
        },
        afterPrint: function() {
            if (showClass) $('.' + showClass).hide();
            if (hideClass) $('.' + hideClass).show();
        }
    });
}



function printTickets(tableContainerId, showClass, hideClass, header = null, cssList) {
    console.log('our css array is : ');
    console.log(cssList);
    $('#' + tableContainerId).printThis({
        // header:'<h1>لیست فاکتور های  درخواستی</h1>',
        // footer:'<h5 class="ui centered">سیستم هوشمند چاپ آنلاین</h5>',
        debug: false, // show the iframe for debugging
        importCSS: true, // import parent page css
        importStyle: true, // import style tags
        printContainer: true, // print outer container/$.selector
        loadCSS: 'admin-assets/style/forms.css'
            // ,
            // 'http://localhost/behab/public/admin-assets/semantic/semantic.rtl.min.css'
            ,

        // path to additional css file - use an array [] for multiple
        // pageTitle:null,
        // add title to print page
        removeInline: false, // remove inline styles from print elements
        removeInlineSelector: "*", // custom selectors to filter inline styles. removeInline must be true
        printDelay: 500, // variable print delay
        header: header, // prefix to html
        // footer: null,               // postfix to html
        base: false, // preserve the BASE tag or accept a string for the URL
        formValues: true, // preserve input/form values
        canvas: false, // copy canvas content
        doctypeString: '...', // enter a different doctype for older markup
        removeScripts: false, // remove script tags from print content
        copyTagClasses: true, // copy classes from the html & body tag
        beforePrintEvent: null, // function for printEvent in iframe
        beforePrint: function() {
            if (showClass) {
                $('.' + showClass).show();
            }
            if (hideClass) {
                $('.' + hideClass).hide();
            }
        }, // function called before iframe is filled
        afterPrint: function() {
                if (showClass) {
                    $('.' + showClass).hide();
                }

                if (hideClass) {
                    $('.' + hideClass).show();
                }
            } // function called before iframe is removed
    });
}

function printDiv(divId, printDivCSS) {
    window.frames["print_frame"].document.body.innerHTML = printDivCSS + document.getElementById(divId).innerHTML;
    window.frames["print_frame"].window.focus();
    window.frames["print_frame"].window.print();
}

// factors section
function subMenu(id) {
    event.preventDefault();
    $("#" + id).transition('swing down');
}

function openSideBar() {
    var sidebar = $('#sidebar');
    var content = $('#content');
    // content.toggleClass('w-100');

    // content.toggleClass('thirteen wide large screen column');
    if (sidebar.hasClass('transform-out')) {
        sidebar.toggleClass('transform-out');
        sidebar.toggleClass('transform-in');
        content.toggleClass('content_full');
        content.toggleClass('content_normal');

    } else {
        if (sidebar.hasClass('transform-in')) {
            sidebar.toggleClass('transform-in');
            content.toggleClass('content_normal');
        }
        sidebar.toggleClass('transform-out');
        content.toggleClass('content_full');

    }
    // $("#sidebar").transition('slide right')
    // sidebar.classList.remove('wide');
    // sidebar.classList.remove('large');
    // sidebar.classList.remove('screen');
    // sidebar.classList.remove('screen');
}

function subMenuHover() {
    // event.preventDefault();
    var element = document.querySelector('#profile-sub-menu-trigger');
    element.addEventListener("mouseover", function() {
        let subMenuItem = document.querySelector('#profile-sub-menu');
        if (!subMenuItem.classList.contains('visible')) {
            setTimeout()
            $("#profile-sub-menu").transition('swing down');
        }
    });
    element.addEventListener("mouseout", function() {
        let subMenuItem = document.querySelector('#profile-sub-menu');
        if (subMenuItem.classList.contains('visible')) {
            $("#profile-sub-menu").transition('swing down');
        }
    });

}

function IsJsonString(str) {
    try {
        JSON.parse(str);
    } catch (e) {
        return false;
    }
    return true;
}

function ObjectToArray(o) {
    var k = Object.getOwnPropertyNames(o);
    var v = Object.values(o);

    var c = function(l) {
        this.k = [];
        this.v = [];
        this.length = l;
    };

    var r = new c(k.length);

    for (var i = 0; i < k.length; i++) {
        r.k[i] = k[i];
        r.v[i] = v[i];
    }
    return r;
}

function toggleId(id, hideClass = false) {
    event.preventDefault();
    if (hideClass) {
        var elements = document.querySelectorAll('.' + hideClass);
        for (let i = 0; i < elements.length; i++) {
            elements[i].classList.remove('visible');
            elements[i].classList.remove('transition');
            elements[i].style.display = 'none'
        }
    }
    $('#' + id).transition('fly up');
}

function toggle(id) {
    event.preventDefault();
    $('#' + id).transition('horizontal flip');
}

function updateInput(name, value) {
    $('[name=' + name + ']').val(value);
}

function formFlow() {
    $('form input, form select, form textarea').keydown(function(e) {
        var self = $(this),
            form = self.parents('form:eq(0)'),
            focusable, next, prev;
        if (e.shiftKey) {
            if (e.keyCode == 13) {
                focusable = form.find('input,a,select,button,textarea').filter(':visible');
                prev = focusable.eq(focusable.index(this) - 1);
                if (prev.length) {
                    prev.focus();
                } else {
                    form.submit();
                }
            }
        }
        // else
        if (e.keyCode == 13) {
            console.log('attribiute : ' + this.getAttribute('data-drop-id'));
            if (this.hasAttribute('data-func')) {
                sumAddRequest();
            }
            if (this.classList.contains('allow-adition')) {
                console.log('this has classList : ' + this.classList);
                return true;
            }
            if (this.hasAttribute('data-date')) {
                let date = this.getAttribute('data-date');
                this.setAttribute('value', date);
            }

            if (this.hasAttribute('data-drop-id')) {
                let dropId = this.getAttribute('data-drop-id');
                $('#' + dropId).dropdown('show');
                if (this.hasAttribute('data-close-dropdown')) {
                    let closeDropId = this.getAttribute('data-close-dropdown');
                    $('#' + closeDropId).dropdown('hide');
                }
                return false;
            } else {
                focusable = form.find('input,a,select,button,textarea').filter(':visible');
                next = focusable.eq(focusable.index(this) + 1);
                if (this.hasAttribute('data-close-dropdown')) {
                    let closeDropId = this.getAttribute('data-close-dropdown');
                    $('#' + closeDropId).dropdown('hide');
                }
                if (next.length) {
                    console.log('next : ' + next.length);
                    next.focus();
                    return false;
                } else {
                    form.submit();
                }
                return false;
            }
        }
    });
}

function retriveData(url, resultContainer, dimmerId) {
    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function() {
            $('#' + dimmerId).dimmer('show');
        },
        success: function(response) {},
        complete: function(data) {
            $('#' + resultContainer).html(data.responseText);
            console.log('data:' + data.responseText);
            $('#' + dimmerId).dimmer('hide');
            formFlow();
            ajaxRepairSemantic();
        }
    });
}

function ajaxRepairSemantic() {
    timePicker();
    $('.ui .checkbox').checkbox();
    $('.menu .item').tab();
    $('.ui.dropdown').dropdown({
        fullTextSearch: true,
        match: 'text',
        ignoreCase: true,
        allowCategorySelection: true,
        message: {
            noResults: 'نتیجه ای یافت نشد'
        },

    });
    $('.ui.dropdown.allow-adition').dropdown({
        fullTextSearch: true,
        allowAdditions: true,
        message: {
            noResults: 'نتیجه ای یافت نشد'
        }
    });
    $('.datePicker').persianDatepicker({
        formatDate: "YYYY-MM-DD",
    });
    $('.persian-date-picker').persianDatepicker({
        formatDate: "YYYY-MM-DD",
    });
    let carEditImage = document.querySelector('#car-edit-image');
    if (carEditImage) {
        $('#car-edit-image').filemanager('image', {
            prefix: route_prefix
        });
    }
}

function dataSet(Value, Destinition) {
    $('#' + Destinition).val(Value);
}

function formValidator(formId, fieldns) {
    let Form = $('#' + formId);
    if (Form) {
        $('#' + formId).form({
            fields: fieldns
        });
    }
}

function filterData(formId, persianDatePicker = false) {
    event.preventDefault();
    let Form = $('#' + formId);
    if (persianDatePicker != false) {
        console.log(persianDatePicker);
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
            console.log('attr type ' + attributeType);
            $('#' + inputId).val(inputValue);
        }
    }
    // let url = Form.attr('action');
    // $.ajax({
    //     url: url,
    //     method:'get',
    //     // data: data,
    // });
}


function insertData(formId, ckEditorName = false, resetForm = false, tableRefresh = false, persianDatePicker = false, extra_data = false) {

    $('#' + formId + '-message').transition('hide');
    event.preventDefault();

    console.log($("input[name='file_Order[]']").val());
    
    // if($("input[name='file_Order[]']").val())

    for (let instance in CKEDITOR.instances) {
        CKEDITOR.instances[instance].updateElement();
    }
    if (persianDatePicker != false) {
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
            $('#' + inputId).val(inputValue);
        }
    }
    let Form = $('#' + formId);
    Form.form('validate form');
    let isValid = Form.form('is valid');

    if (isValid) {
        if (ckEditorName != false) {
            for (let i = 0; i < ckEditorName.length; i++) {
                $('[name=' + ckEditorName[i] + ']').val(CKEDITOR.instances[ckEditorName[i]].getData());
            }
        }

        let url = Form.attr('action');
        var form = $('#' + formId)[0];
        var data = new FormData(form);

        if (extra_data) {
            for (i in extra_data) {
                data.append(i, extra_data[i]);
            }
        }

        let showProgressBar = !(extra_data && extra_data['next_step']);

        $.ajax({
            url: url,
            data: data,
            type: 'post',
            processData: false,
            contentType: false,
            xhr: function() {
                var xhr = $.ajaxSettings.xhr();
                if (xhr.upload && showProgressBar) {
                    $('#progressWrapper').show();
                    xhr.upload.addEventListener('progress', function(event) {
                        if (event.lengthComputable) {
                            var percentComplete = Math.round((event.loaded / event.total) * 100);
                            $('#progressBar').css('width', percentComplete + '%');
                            $('#progressPercent').text(percentComplete + '%');
                        }
                    }, false);
                }
                return xhr;
            },
            beforeSend: function() {
                $('#' + formId + '-dimmer').dimmer('show');
            },
            success: function(data) {
                $('#' + formId + '-dimmer').dimmer('hide');
                $("button[type=submit]").attr("disabled", false);
                $('#progressWrapper').hide();

                if (data['status'] !== undefined && data['status'] == 200 && data['message'] !== undefined) {
                    Swal.fire({
                        title: "موفقیت آمیز بود.",
                        text: data['message'],
                        icon: "success"
                    }).then(() => {
                        window.location.reload();
                    });
                }
                else if (data['status'] !== undefined && data['status'] !== 200 && data['message'] !== undefined) {
                    Swal.fire({
                        title: "خطا",
                        text: data['message'],
                        icon: "error"
                    });
                }
                else if (data['status'] !== undefined && data['url']) {
                    window.location.href = data['url'];
                } else if (extra_data && extra_data['next_step']) {
                    $("body").html(data);
                    let container = document.getElementById('multiStepContainer');
                    let topSelect = createSelect(partsData, "یک منوی اصلی را انتخاب کنید");
                    container.appendChild(topSelect);
                    attachListener(topSelect, partsData);
                } else {
                    window.location.reload();
                }
            },
            error: function(xhr, status, error) {
                $('#' + formId + '-dimmer').dimmer('hide');
                $('#progressWrapper').hide();
                var err = eval("(" + xhr.responseText + ")");
                Object.keys(err.errors).forEach(function(item) {
                    $('#' + formId + '-message').append('<p style="color:red">' + err.errors[item][0] + '</p>');
                });
                $('#' + formId + '-message').transition('fly up');
            },
            complete: function() {
                $('#progressWrapper').hide();
            }
        });
    }
}


function insertOrder(formId, ckEditorName = false, resetForm = false, tableRefresh = false, persianDatePicker = false, extra_data = false) {

    $('#' + formId + '-message').transition('hide');
    event.preventDefault();

    if($("input[name='file_Order[]']").val()!=""){
        let html = `
            <div class="swal-item">
                فایل انتخاب شده آپلود نشده است لطفا برای آپلود بر روی دکمه 
                <br/>
                <span class="swal-line">
                    <button type="button" style="cursor: pointer;" class="bg- rounded p-2 alert-success border-0"><i title="" class="icon upload "></i></button>
                </span>
                <br/>
                کلیک کنید
            </div>
        `;
        Swal.fire({
            title: 'خطا',
            html: html,
            icon: 'error',
            confirmButtonText: 'باشه'
        });
        return;
    }

    let teeth = $("#selected_teeth").val();
    if(teeth==""){
        Swal.fire('خطا','حداقل یک دندان را باید انتخاب کنید','error');
        return;
    }


    
    
    // if($("input[name='file_Order[]']").val())

    for (let instance in CKEDITOR.instances) {
        CKEDITOR.instances[instance].updateElement();
    }
    if (persianDatePicker != false) {
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
            $('#' + inputId).val(inputValue);
        }
    }
    let Form = $('#' + formId);
    Form.form('validate form');
    let isValid = Form.form('is valid');

    if (isValid) {
        if (ckEditorName != false) {
            for (let i = 0; i < ckEditorName.length; i++) {
                $('[name=' + ckEditorName[i] + ']').val(CKEDITOR.instances[ckEditorName[i]].getData());
            }
        }

        let url = Form.attr('action');
        var form = $('#' + formId)[0];
        var data = new FormData(form);

        if (extra_data) {
            for (i in extra_data) {
                data.append(i, extra_data[i]);
            }
        }

        let showProgressBar = !(extra_data && extra_data['next_step']);

        $.ajax({
            url: url,
            data: data,
            type: 'post',
            processData: false,
            contentType: false,
            xhr: function() {
                var xhr = $.ajaxSettings.xhr();
                if (xhr.upload && showProgressBar) {
                    $('#progressWrapper').show();
                    xhr.upload.addEventListener('progress', function(event) {
                        if (event.lengthComputable) {
                            var percentComplete = Math.round((event.loaded / event.total) * 100);
                            $('#progressBar').css('width', percentComplete + '%');
                            $('#progressPercent').text(percentComplete + '%');
                        }
                    }, false);
                }
                return xhr;
            },
            beforeSend: function() {
                $('#' + formId + '-dimmer').dimmer('show');
            },
            success: function(data) {
                $('#' + formId + '-dimmer').dimmer('hide');
                $("button[type=submit]").attr("disabled", false);
                $('#progressWrapper').hide();

                if (data['status'] !== undefined && data['status'] == 200 && data['message'] !== undefined) {
                    Swal.fire({
                        title: "موفقیت آمیز بود.",
                        text: data['message'],
                        icon: "success"
                    }).then(() => {
                        window.location.reload();
                    });
                }
                else if (data['status'] !== undefined && data['status'] !== 200 && data['message'] !== undefined) {
                    Swal.fire({
                        title: "خطا",
                        text: data['message'],
                        icon: "error"
                    });
                }
                else if (data['status'] !== undefined && data['url']) {
                    window.location.href = data['url'];
                } else if (extra_data && extra_data['next_step']) {
                    $("body").html(data);
                    let container = document.getElementById('multiStepContainer');
                    let topSelect = createSelect(partsData, "یک منوی اصلی را انتخاب کنید");
                    container.appendChild(topSelect);
                    attachListener(topSelect, partsData);
                } else {
                    window.location.reload();
                }
            },
            error: function(xhr, status, error) {
                $('#' + formId + '-dimmer').dimmer('hide');
                $('#progressWrapper').hide();
                var err = eval("(" + xhr.responseText + ")");
                Object.keys(err.errors).forEach(function(item) {
                    $('#' + formId + '-message').append('<p style="color:red">' + err.errors[item][0] + '</p>');
                });
                $('#' + formId + '-message').transition('fly up');
            },
            complete: function() {
                $('#progressWrapper').hide();
            }
        });
    }
}



function getData(formId, persianDatePicker = false) {
    $('#' + formId + '-message').transition('hide');
    event.preventDefault();
    if (persianDatePicker != false) {
        console.log(persianDatePicker);
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
            console.log('attr type ' + attributeType);
            $('#' + inputId).val(inputValue);
        }
    }
    let Form = $('#' + formId);
    Form.form('validate form');
    let isValid = Form.form('is valid');
    if (isValid) {
        // Form.submit();
        // let data = Form.serialize();
        let url = Form.attr('action');

        var form = $('#' + formId)[0];
        var data = new FormData(form);

        $.ajax({
            url: url,
            data: data,
            type: 'post',
            processData: false,
            contentType: false,
            beforeSend: function() {

            },
            success: function(response) {},
            complete: function(data) {
                console.log(data.responseText)

            }
        });
    }
}

function insertDataAudio(formId) {
    event.preventDefault();
    var Form = $('#' + formId);
    var form = $('#' + formId)[0];
    var formData = new FormData(form);
    let url = Form.attr('action');
    // var audio_files = [];
    var link = $("input[name='audio[]']").val();
    // $("input[name='audio[]']").each(function() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', link, true);
    xhr.responseType = 'blob';
    xhr.onload = function(e) {
        if (this.status == 200) {
            var myBlob = this.response;
            // audio_files.push(myBlob);
            formData.append('audio_files', myBlob);
            // console.log(audio_files)
        }
    };
    xhr.send();
    // });
    // formData.append('audio_files',audio_files);

    $.ajax({
        url: url,
        type: "POST",
        data: formData,
        processData: false,
        contentType: false,
    });

}

function checkOrderStep(url, formId, fields, index, messageId, final = false) {
    $('#' + messageId).transition('hide');
    $('#' + messageId).transition('hide');
    let Form = $('#' + formId);
    var isValid = [];
    var valid_number = 0;
    for (let i = 0; i < fields.length; i++) {
        isValid[i] = Form.form('validate field', fields[i]);
        isValid[i] == true ? valid_number++ : '';
    }
    console.log(valid_number);
    if (valid_number == fields.length) {
        // Form.submit();
        let data = Form.serialize();
        $.ajax({
            url: url,
            data: data,
            type: 'post',
            beforeSend: function() {},
            success: function(response) {},
            complete: function(data) {
                if (IsJsonString(data.responseText)) {
                    var final = JSON.parse(data.responseText);
                    if (final.status == 'ok') {
                        final = true;
                    } else {
                        final = false;
                    }
                }
                console.log(final);
                if (data.responseText == 'ok') {
                    $('#bill-steps a:eq(' + index + ')').removeClass('disable-click');
                    $('#bill-steps a:eq(' + (index - 1) + ')').addClass('completed');
                } else if (final) {
                    var finalText = JSON.parse(data.responseText);
                    $('#order-final-price-1').html(finalText.price);
                    $('#order-final-price-2').html(finalText.price);
                    $('#bill-steps a:eq(' + index + ')').removeClass('disable-click');
                    $('#bill-steps a:eq(' + (index - 1) + ')').addClass('completed');
                } else {
                    $('#' + messageId).html(data.responseText);
                    $('#' + messageId).transition('fly up');
                }
            }
        });
    } else {
        $('#' + messageId).html('لطفا ابتدا اطلاعات این گام را تکمیل نمایید');
        $('#' + messageId).transition('fly up');
    }
}
// $(button).attr("disabled", true);

function updateData(formId, ckEditorName = false, resetForm = false, tableRefresh = false, persianDatePicker = false, json = false) {
    
    Swal.fire({
        title: 'در حال پردازش...',
        text: 'لطفاً صبر کنید',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });
    
    $('#' + formId + '-message').transition('hide');
    event.preventDefault();

    if (persianDatePicker != false) {
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
            $('#' + inputId).val(inputValue);
        }
    }

    let Form = $('#' + formId);
    Form.form('validate form');
    let isValid = Form.form('is valid');
    if (isValid) {
        // Form.submit();

        if (ckEditorName !== false) {
            if (typeof CKEDITOR !== 'undefined' && CKEDITOR.instances[ckEditorName]) {
                CKEDITOR.instances[ckEditorName].updateElement();
            }
        }

        let data = Form.serialize();
        let url = Form.attr('action');
        $.ajax({
            url: url,
            data: data,
            type: 'put',
            beforeSend: function() {
                $('#' + formId + '-dimmer').dimmer('show');
                $("button[type=submit]").attr("disabled", true);
            },
            success: function(response) {},
            complete: function(data) {
                $('#' + formId + '-dimmer').dimmer('hide');
                $("button[type=submit]").attr("disabled", false);
                if (data.responseJSON && data.responseJSON['status'] != 200) {
                    $('#' + formId + '-message').html('<p style="color:red">' + data.responseJSON['message'] + '</p>');
                    $('#' + formId + '-message').transition('fly up');
                    Swal.close();
                } else if (data.responseJSON && data.responseJSON['status'] == 200) {
                    if (data.responseJSON['url']) {
                        window.location.href = data.responseJSON['url']
                    } else {
                        $('#' + formId + '-message').html(data.responseJSON['message']);
                        $('#' + formId + '-message').transition('fly up');
                    }
                    Swal.close();
                } else {
                    window.location.reload();
                    Swal.close();
                }
            }
        });
    }
}


function fileUpload(formId, file_name) {

    $('#' + formId + '-message').transition('hide');

    event.preventDefault();

    data = new FormData();

    data.append(file_name, $('input[id=' + file_name + ']').prop('files')[0]);
    data.append("_token", $('meta[name="csrf-token"]').attr('content'));

    $.ajax({
        url: '/file_upload',
        data: data,
        type: 'post',
        contentType: false,
        processData: false,
        beforeSend: function() {
            $('#' + formId + '-dimmer').dimmer('show');
            $("button[type=submit]").attr("disabled", true);
        },
        success: function(response) {},
        complete: function(data) {
            $('#' + formId + '-dimmer').dimmer('hide');
            $("button[type=submit]").attr("disabled", false);
            document.getElementById(file_name + '_address').value = data.responseText;
            document.getElementById(file_name + '_onclick').innerHTML = "بارگذاری شد"
        }
    });
}

function deleteFile(formId, file_name) {
    document.getElementById(file_name).value = "";
    document.getElementById(file_name + '_address').value = "";
    document.getElementById(file_name + '_onclick').innerHTML = "بارگذاری"
}

function getInstruments(url) {
    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function() {},
        success: function(response) {},
        complete: function(data) {
            $('#instruments').html(data.responseText);
            console.log(data.responseText);
        }
    });
}

function tableAjaxReload(tableContainer, TableId = false, eventCheck = true) {
    if (eventCheck == true) {
        event.preventDefault();
    }
    url = $('#' + tableContainer).attr('data-url');
    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function() {
            $('#' + tableContainer + '-dimmer').dimmer('show');
        },
        success: function(response) {},
        complete: function(data) {
            $('#' + tableContainer).html(data.responseText);
            $('#' + tableContainer + '-dimmer').dimmer('hide');
            ajaxRepairSemantic();
            if (TableId != false && TableId != 'null') {
                var table = $('#' + TableId).DataTable({
                    select: false,
                    "language": {
                        "info": " نمایش " + " _PAGE_ از _PAGES_",
                        "emptyTable": "هنوز داده ای منتشر نشده است",
                        "infoEmpty": "داده ای برای نمایش وجود ندارد",
                        "infoFiltered": " - " + " فیلتر شده ازمیان " + " _MAX_ " + "داده ",
                        "lengthMenu": "نمایش" + " _MENU_ " + "داده",
                        "loadingRecords": "درحال بارگذاری... ",
                        "processing": "درحال پردازش...",
                        "search": "جستجو : ",
                        "zeroRecords": "داده ای مرتبط با موضوع جستجو وجود ندارد",
                        "paginate": {
                            "first": "صفحه اول",
                            "last": "ضفحه آخر",
                            "next": "بعدی",
                            "previous": "قبلی"
                        },
                    }
                });
            } else {
                var table = $('table').DataTable({
                    select: false,
                    "language": {
                        "info": " نمایش " + " _PAGE_ از _PAGES_",
                        "emptyTable": "هنوز داده ای منتشر نشده است",
                        "infoEmpty": "داده ای برای نمایش وجود ندارد",
                        "infoFiltered": " - " + " فیلتر شده ازمیان " + " _MAX_ " + "داده ",
                        "lengthMenu": "نمایش" + " _MENU_ " + "داده",
                        "loadingRecords": "درحال بارگذاری... ",
                        "processing": "درحال پردازش...",
                        "search": "جستجو : ",
                        "zeroRecords": "داده ای مرتبط با موضوع جستجو وجود ندارد",
                        "paginate": {
                            "first": "صفحه اول",
                            "last": "ضفحه آخر",
                            "next": "بعدی",
                            "previous": "قبلی"
                        },
                    }
                });
            }
        }
    });
}

function tablesRefresh(id, eventReload = false) {
    for (let i = 0; i < id.length; i++) {
        tableAjaxReload(id[i][0], id[i][1], eventReload);
    }
}

function tableRefresh(id) {
    $('#' + id).DataTable({
        select: false,
        "language": {
            "info": " نمایش " + " _PAGE_ از _PAGES_",
            "emptyTable": "هنوز داده ای وارد نشده است",
            "infoEmpty": "داده ای برای نمایش وجود ندارد",
            "infoFiltered": " - " + " فیلتر شده ازمیان " + " _MAX_ " + "داده ",
            "lengthMenu": "نمایش" + " _MENU_ " + "داده",
            "loadingRecords": "درحال بارگذاری... ",
            "processing": "درحال پردازش...",
            "search": "جستجو : ",
            "zeroRecords": "داده ای مرتبط با موضوع جستجو وجود ندارد",
            "paginate": {
                "first": "صفحه اول",
                "last": "ضفحه آخر",
                "next": "بعدی",
                "previous": "قبلی"
            },
        }
    })
}

function addItem(itemId, appendContainer) {
    var item = $("#" + itemId).clone();
    item.css('opacity', '1');
    item.addClass('ajax-delete-item');
    item.attr('id', '');
    item.appendTo("#" + appendContainer);
    addFontClassFormInputs('iransans')
}

function openModal(url, id, modalId, tableContainer, tableId = false, messageId) {

    $('#' + messageId).transition('hide');
    $('#' + modalId +'-form-id').val(id);
    $('#' + modalId).modal({
        // transition:'slide left',
        transition: 'horizontal flip',
        onApprove: function() {
            let Form = $('#' + modalId + '-form');
            let data = Form.serialize();
            Form.form('validate form');
            let isValid = Form.form('is valid');

            if (isValid) {
                $.ajax({
                    url: url,
                    data: data,
                    type: 'post',
                    beforeSend: function() {},
                    success: function(response) {},
                    complete: function(data) {
                        if (data.responseJSON) {
                            var status = data.responseJSON['status'];
                            if (status === 200) {
                                window.location.reload();
                            } else {
                                $('#' + messageId).html(data.responseJSON['message']);
                                $('#' + messageId).transition('fly up');
                            }
                        } else {
                            window.location.reload();
                            Form.form('reset');
                        }
                    }
                });
            } else {
                return false;
            }

        },
        onDeny: function() {},
        onHide: function() {

        }
    }).modal('show');
}

function openModalEdit(modalId, url, tableContainer, messageId, ckEditorName = false, editorCode = false, imageUploadButtonId = false, tableId = false, persianDatePicker = false, fileUploadType) {
    $('#' + messageId).transition('hide');

    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function () {
            $('#' + modalId + '-dimmer').dimmer('show');
        },
        success: function (response) {},
        complete: function (data) {
            $('#' + modalId + '-dimmer').dimmer('hide');
            $('#' + modalId + '-result').html(data.responseText);
            addFontClassFormInputs('iransans');
            ajaxRepairSemantic();

            if (ckEditorName != false) {
                for (let i = 0; i < ckEditorName.length; i++) {
                    CKEDITOR.replace(ckEditorName[i], editorCode);
                }
            }

            if (imageUploadButtonId != false) {
                let uploadType = fileUploadType ? 'file' : 'image';
                for (let i = 0; i < imageUploadButtonId.length; i++) {
                    $('#' + imageUploadButtonId[i]).filemanager(uploadType, {
                        prefix: route_prefix
                    });
                }
            }

            formFlow();

            $('#' + modalId).modal({
                transition: 'horizontal flip',
                onApprove: function () {
                    let Form = $('#' + modalId + '-form');

                    if (persianDatePicker != false) {
                        for (let i = 0; i < persianDatePicker.length; i++) {
                            let inputId = $('#' + persianDatePicker[i]).attr('data-input');
                            let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
                            let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
                            if (inputValue) {
                                $('#' + inputId).val(inputValue);
                            }
                        }
                    }

                    if (ckEditorName != false) {
                        for (let i = 0; i < ckEditorName.length; i++) {
                            $('[name=' + ckEditorName[i] + ']').val(CKEDITOR.instances[ckEditorName[i]].getData());
                        }
                    }

                    let data = Form.serialize();
                    let url = Form.attr('action');
                    Form.form('validate form');
                    let isValid = Form.form('is valid');

                    if (isValid) {
                        $.ajax({
                            url: url,
                            data: data,
                            type: 'PUT',
                            beforeSend: function () {
                                $('#' + modalId + '-dimmer').dimmer('show');
                            },
                            success: function (response) {},
                            complete: function (data) {
                                $('#' + modalId + '-dimmer').dimmer('hide');

                                if (data.responseJSON) {
                                    let status = data.responseJSON['status'];
                                    let message = data.responseJSON['message'] || "عملیات انجام شد.";

                                    if (status === 200) {
                                        Swal.fire({
                                            title: "موفقیت آمیز بود.",
                                            text: message,
                                            icon: "success"
                                        }).then(() => {
                                            window.location.reload();
                                        });
                                    } else {
                                        Swal.fire({
                                            title: "خطا",
                                            text: message,
                                            icon: "error"
                                        });
                                    }
                                } else {
                                    window.location.reload();
                                }
                            }
                        });
                    } else {
                        return false;
                    }
                },
                onDeny: function () {},
                onHide: function () {}
            }).modal('show');


            $(".has-persian-datepicker").each(function () {
                var $input = $(this);
                var hasValue = $input.val().trim() !== "";

                $input.pDatepicker({
                    format: "YYYY-MM-DD",
                    initialValue: hasValue,
                    onSelect: function (unix) {
                        $input.val(new persianDate(unix).toLocale("en").format("YYYY-MM-DD"));
                    },
                });
            });

            $(".has-persian-datepicker").each(function () {
                convDate = convertPersianToEnglish($(this).val());
                $(this).val(convDate);
            });
        }
    });
}


function convertToStandardNumber(e, returned = false) {
    let isObject = false;
    let x = e;
    if (typeof e === 'object' && e.value) {
        isObject = true;
        x = e.value;
    }
    x = x.toString();
    let persianNumbers = [/۰/g, /۱/g, /۲/g, /۳/g, /۴/g, /۵/g, /۶/g, /۷/g, /۸/g, /۹/g];
    let englishNumbers = [/0/g, /1/g, /2/g, /3/g, /4/g, /5/g, /6/g, /7/g, /8/g, /9/g];
    for (let i = 0; i < 10; i++) {
        x = x.replace(persianNumbers[i], i).replace(englishNumbers[i], i);
    }
    //x = x.replace(/[^0-9 ]/g, "");
    if (returned || !isObject)
        return x
    e.value = x;
}

function numberFormat(e) {
    let isObject = false;
    let x = e;
    if (typeof e === 'object') {
        isObject = true;
        x = e.value;
    }
    if (!x)
        return 0;
    x = convertToStandardNumber(x.toString().replace(/\,/g, ''), true)
        .toString().replace(/(.)(?=(\d{3})+$)/g, '$1,');
    if (!isObject)
        return x
    e.value = x;
}


function openModalStore(modalId, url, tableContainer, messageId, ckEditorName = false, editorCode = false, imageUploadButtonId = false, tableId = false, persianDatePicker = false, fileUploadType) {
    $('#' + messageId).transition('hide');
    $.ajax({
        url: url,
        type: 'get',
        beforeSend: function() {
            $('#' + modalId + '-dimmer').dimmer('show');
        },
        success: function(response) {},
        complete: function(data) {
            $('#' + modalId + '-dimmer').dimmer('hide');
            $('#' + modalId + '-result').html(data.responseText);

            addFontClassFormInputs('iransans');
            ajaxRepairSemantic();
            if (ckEditorName != false) {
                for (let i = 0; i < ckEditorName.length; i++) {
                    CKEDITOR.replace(ckEditorName[i], editorCode);
                }
            }
            if (imageUploadButtonId != false) {
                if (fileUploadType != false) {
                    var uploadType = 'file'
                } else {
                    var uploadType = 'image'
                }
                for (let i = 0; i < imageUploadButtonId.length; i++) {
                    $('#' + imageUploadButtonId[i]).filemanager(uploadType, {
                        prefix: route_prefix
                    });
                }
            }
            formFlow();
            if (data.responseJSON && data.responseJSON['status'] === false) {
                var error_message = document.getElementById('error-message');
                error_message.removeAttribute("style", "display: none;");
                error_message.setAttribute("style", "display: block;");
                $('#error-message').html('<i class="close icon"></i><div class="header" >' + data.responseJSON['message'] + '</div>');
            } else {
                $('#' + modalId).modal({
                    // transition:'slide left',
                    transition: 'horizontal flip',
                    onApprove: function() {
                        let Form = $('#' + modalId + '-form');

                        // Form.submit();
                        if (persianDatePicker != false) {
                            console.log(persianDatePicker)
                            for (let i = 0; i < persianDatePicker.length; i++) {
                                let inputId = $('#' + persianDatePicker[i]).attr('data-input');
                                let attributeType = $('#' + persianDatePicker[i]).attr('data-attr');
                                let inputValue = $('#' + persianDatePicker[i]).attr(attributeType);
                                console.log('attr type ' + attributeType);
                                $('#' + inputId).val(inputValue);
                            }
                        }
                        if (ckEditorName != false) {
                            for (let i = 0; i < ckEditorName.length; i++) {
                                $('[name=' + ckEditorName[i] + ']').val(CKEDITOR.instances[ckEditorName[i]].getData());
                            }
                        }
                        let data = Form.serialize();
                        let url = Form.attr('action');
                        Form.form('validate form');
                        let isValid = Form.form('is valid');
                        if (isValid) {
                            $.ajax({
                                url: Form.attr('action'),
                                data: data,
                                type: 'post',
                                beforeSend: function() {
                                    $('#' + modalId + '-dimmer').dimmer('show');
                                },
                                success: function(response) {},
                                complete: function(data) {
                                    if (data.responseJSON) {
                                        var status = data.responseJSON['status'];
                                        if (status === 200) {
                                            if (data.responseJSON['url']) {
                                                window.location.href = data.responseJSON['url'];
                                            } else {
                                                window.location.reload();
                                            }

                                        } else {
                                            $('#' + modalId + '-dimmer').dimmer('hide');
                                            $('#' + messageId).html(data.responseJSON['message']);
                                            $('#' + messageId).transition('fly up');
                                        }
                                    } else {
                                        window.location.reload();
                                    }


                                }
                            });
                        } else {
                            return false;
                        }

                    },
                    onDeny: function() {},
                    onHide: function() {

                    }
                }).modal('show');
            }
        }
    })

}

function openModalDelete(modalId, className, tableContainer, messageId, TableId = false, t) {
    event.preventDefault();
    $('#' + messageId).transition('hide');
    $('#' + modalId).modal({
        onApprove: function() {
            let Form = $('.' + className);
            // Form.submit();
            let data = Form.serialize();
            // console.log('data : '+ data);
            let url = Form.attr('action');
            $.ajax({
                url: url,
                data: data,
                type: 'delete',
                beforeSend: function() {
                    $('#' + modalId + '-dimmer').dimmer('show');
                },
                success: function(response) {
                    if(response.swal){
                        Swal.fire({
                            title: response.title,
                            text: response.message,
                            icon: response.type
                        }).then((result) => {
                            window.location.reload();
                        });
                    }
                },
                complete: function(data) {
                    $('#' + modalId + '-dimmer').dimmer('hide');
                    $('#' + messageId).html(data.responseJSON['message'] ?? '');
                    $('#' + messageId).transition('fly up');
                    var table = document.getElementById(tableContainer);

                    if(data.responseJSON['swal']){
                        return;
                    }
                    
                    if (table) {
                        $("#" + tableContainer).load(window.location + " #" + tableContainer);
                    } else {
                        window.location.reload();
                    }

                }
            });
        },
        onDeny: function() {},
        onHide: function() {

        }
    }).modal('show');
}

function transitionTada() {
    $('.message-number').transition('pulse', '1000ms');
    $('.message-number').transition('tada', '1000ms');
}

function removeTag(tag) {
    // $('.'+itemClass+'select').attr('name','sensorList['+dataIndex+'][]');
    $(tag).parent().remove();
}

function addFontClassFormInputs(fontClass) {
    inputs = document.getElementsByTagName('input');
    for (let i = 0; i < inputs.length; i++) {
        if (!inputs[i].classList.contains(fontClass)) {
            inputs[i].classList.add(fontClass);
        }
    }
}

function sumAddRequest() {
    let number = $('[name=count]').val();
    let weight = $('[name=weight]').val();
    $('#sum_add_form').val(parseFloat(number) * parseFloat(weight));
}

$(document).ready(function() {
    $('#sidebar-trigger').sidebar();
    setInterval(transitionTada, 7000);
    // semantic codes
    $('.menu .item').tab();
    $('.ui.dropdown').dropdown({
        fullTextSearch: true,
        match: 'text',
        ignoreCase: true,
        allowCategorySelection: true,
        message: {
            noResults: 'نتیجه ای یافت نشد'
        },
        clearable: true
    });
    $('.ui.dropdown.allow-adition').dropdown({
        fullTextSearch: true,
        allowAdditions: true,
        message: {
            noResults: 'نتیجه ای یافت نشد'
        }
    });
    $('.ui .checkbox').checkbox();
    $('.ui.accordion')
        .accordion();
    if ($('table').length > 0) {

    }


    $('.persian-date-picker').persianDatepicker({
        formatDate: "YYYY-MM-DD",
    });
    $('.datePicker').persianDatepicker({
        formatDate: "YYYY-MM-DD",
    });
    addFontClassFormInputs('iransans');
    // $('body').on('keydown', 'input, select, textarea', function(e) {
    //     var self = $(this)
    //         , form = self.parents('form:eq(0)')
    //         , focusable
    //         , next
    //         , prev
    //     ;
    //     if (e.shiftKey) {
    //         if (e.keyCode == 13) {
    //             focusable =   form.find('input,a,select,button,textarea').filter(':visible');
    //             prev = focusable.eq(focusable.index(this)-1);
    //             if (prev.length) {
    //                 prev.focus();
    //             } else {
    //                 form.submit();
    //             }
    //         }
    //     }
    //     // else
    //     if (e.keyCode == 13) {
    //         console.log('attribiute : '+this.getAttribute('data-drop-id'));
    //         if (this.hasAttribute('data-drop-id')){
    //             let dropId = this.getAttribute('data-drop-id');
    //             $('#'+dropId).dropdown('show');
    //             return false;
    //         } else {
    //             focusable = form.find('input,a,select,button,textarea').filter(':visible');
    //             next = focusable.eq(focusable.index(this)+1);
    //             if (next.length) {
    //                 console.log('next : '+ next.length);
    //                 next.focus();
    //                 return false;
    //             } else {
    //                 form.submit();
    //             }
    //             return false;
    //         }
    //
    //     }
    // });

    formFlow();
    $("a").on('click', function(event) {
        // Make sure this.hash has a value before overriding default behavior
        if (this.hash !== "") {
            // Prevent default anchor click behavior
            event.preventDefault();

            // Store hash
            var hash = this.hash;

            // Using jQuery's animate() method to add smooth page scroll
            // The optional number (800) specifies the number of milliseconds it takes to scroll to the specified area
            $('html, body').animate({
                scrollTop: $(hash).offset().top
            }, 1400, function() {

                // Add hash (#) to URL when done scrolling (default click behavior)
                window.location.hash = hash;
            });
        } // End if
    });

    timePicker();
});


$(document).ready(function() {
    var to, from;
    // to = $("[name=from_date_range]").persianDatepicker({
    //     inline: true,
    //     formatPersian: false,
    //     altFormat: 'LLLL',
    //     initialValue: true,
    //     onSelect: function(unix) {
    //         to.touched = true;
    //         if (from && from.options && from.options.maxDate != unix) {
    //             var cachedValue = from.getState().selected.unixDate;
    //             from.options = {
    //                 maxDate: unix
    //             };
    //             if (from.touched) {
    //                 from.setDate(cachedValue);
    //             }
    //         }
    //     },
    //     formatter: function(unix) {
    //         return 'selected unix: ' + unix;
    //     }
    // });
    // from = $("[name=to_date_range]").persianDatepicker({
    //     inline: true,
    //     altFormat: 'LLLL',
    //     initialValue: false,
    //     onSelect: function(unix) {
    //         from.touched = true;
    //         if (to && to.options && to.options.minDate != unix) {
    //             var cachedValue = to.getState().selected.unixDate;
    //             to.options = {
    //                 minDate: unix
    //             };
    //             if (to.touched) {
    //                 to.setDate(cachedValue);
    //             }
    //         }
    //     },
    //     formatter: function(unix) {
    //         return 'selected unix: ' + unix;
    //     }
    // });

    $(document).on('input propertychange paste', '.date_range_field', function(e) {
        var t = $(this);
        if (t.val() == '') t.attr('data-gdate', '');
    });

    $(document).on('submit', '#filter_date_range', function(e) {
        var from_date = $("[name=from_date_range]").attr('data-gdate') == undefined ? '' : $("[name=from_date_range]").attr('data-gdate');
        var to_date = $("[name=to_date_range]").attr('data-gdate') == undefined ? '' : $("[name=to_date_range]").attr('data-gdate');
        var loc = $(this).attr('action') + '?from_date_range=' + from_date + '&to_date_range=' + to_date;
        window.location = loc;
        e.preventDefault();
        e.stopPropagation();
    });
});



function done_barcode_complete(device, id, baseProcessId) {

    
    $.ajax({
            url: '/personnel-section/barcode-reception-complete/' + id + '/' + baseProcessId,
            type: 'get',
            beforeSend: function() {
                $('#default- ').dimmer('show');
                $("input[type=submit]").attr("disabled", true);
            },
            complete: function() {
                $('#default-dimmer').dimmer('hide');
            }
        })
        .done(function(responseData) {
            var error_message = document.getElementById('error-message');
            if (responseData.status === false)
            {
                $('#default-dimmer').dimmer('hide');
                $("input[type=submit]").attr("disabled", false);

                Swal.fire({
                    icon: "error",
                    title:  responseData.message,
                    showConfirmButton: true,
                    timer: 2000
                });
            } 
            else if (responseData.status === true) 
            {
                error_message.setAttribute("style", "display: none;");
                if (device === 'web') 
                {
                    $('#done_barcode_web_'+id).remove()
                    $("input[type=submit]").attr("disabled", false);

                    $('#default-dimmer').dimmer('hide');

                    Swal.fire({
                        icon: "success",
                        title: "<b>با موفقیت پذیرش شد .</b>",
                        showConfirmButton: true,
                        timer: 2000
                    });
                    // location.replace("/personnel-section/personnel-processes")
                }

            }
        }).fail(function() {
            console.log('Failed');
        });
}


function done_barcode(device, id, personnel_id = null) {

    Swal.fire({
        title: 'در حال پردازش...',
        text: 'لطفاً صبر کنید',
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: () => {
            Swal.showLoading();
        }
    });

    $.ajax({
        url: '/personnel-section/barcode-test/ldo/' + id,
        type: 'get',
        data: {
            personnel_id: personnel_id !== undefined ? personnel_id : null
        },
        beforeSend: function () {
            $('#default-dimmer').dimmer('show');
            $("input[type=submit]").attr("disabled", true);
        },
        complete: function () {
            $('#default-dimmer').dimmer('hide');
        }
    }).done(function (responseData) {
        Swal.close();
        var error_message = document.getElementById('error-message');
        if (responseData.status === false) {
            $('#default-dimmer').dimmer('hide');
            $("input[type=submit]").attr("disabled", false);

            Swal.fire({
                icon: "error",
                title: responseData.message,
                showConfirmButton: true,
                timer: 2000
            });
        } else if (responseData.status === true) {
            error_message.setAttribute("style", "display: none;");
            if (device === 'web') {
                $('#done_barcode_web_' + id).remove();
                $("input[type=submit]").attr("disabled", false);
                $('#default-dimmer').dimmer('hide');

                Swal.fire({
                    icon: "success",
                    title: "<b>با موفقیت پذیرش شد .</b>",
                    showConfirmButton: true,
                    timer: 1500
                });

                setTimeout(function () {
                    window.location.reload();
                }, 1500);
            }
        }
    }).fail(function () {
        Swal.close();
        console.log('Failed');
    });
}

// barcode-reception-complete

function done_reciption_barcode(device, id, baseProcessId) {
    $.ajax({
            url: '/personnel-section/barcode-reception-complete/' + id + '/' + baseProcessId,
            type: 'get',
            beforeSend: function() {
                $('#default-dimmer').dimmer('show');
                $("input[type=submit]").attr("disabled", true);
            },
            complete: function() {
                $('#default-dimmer').dimmer('hide');
            }
        })
        .done(function(responseData) {
            var error_message = document.getElementById('error-message');
            if (responseData.status === false) {
                error_message.removeAttribute("style", "display: none;");
                error_message.setAttribute("style", "display: block;");
                $('#error-message').html('<i class="close icon"></i><div class="header" >' + responseData.message + '</div>');

            } else if (responseData.status === true) {
                error_message.setAttribute("style", "display: none;");
                if (device === 'web') {
                    location.replace("/personnel-section/personnel-processes-not-completed")
                }

            }
        }).fail(function() {
            console.log('Failed');
        });
}

function finish(formId, identifier, persianDatePicker = false, extra_data = false) {
    event.preventDefault();

    let Form = $('#' + formId);
    let form = Form[0];
    let data = new FormData(form);

    if (persianDatePicker !== false) {
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i] + '_' + identifier).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i] + '_' + identifier).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i] + '_' + identifier).attr(attributeType);
            data.append('receive_date', inputValue);
        }
    }

    if (extra_data) {
        for (let i = 0; i < extra_data.length; i++) {
            data.append(extra_data[i], $('#' + extra_data[i] + '-' + identifier).val());
        }
    }

    let url = Form.attr('action');

    // دسترسی به المان‌های Progress Bar
    let progressWrapper = $('#progressWrapper');
    let progressBar = $('#progressBar');
    let progressPercent = $('#progressPercent');
    let timeRemaining = $('#timeRemaining'); // زمان باقی‌مانده

    // ذخیره زمان شروع
    let startTime = Date.now();

    // آماده کردن AJAX با XHR سفارشی
    $.ajax({
        url: url,
        type: 'POST',
        data: data,
        contentType: false,
        processData: false,
        xhr: function() {
            let myXhr = $.ajaxSettings.xhr();
            if (myXhr.upload) {
                myXhr.upload.onprogress = function(e) {
                    if (e.lengthComputable) {
                        let now = Date.now();
                        let elapsed = (now - startTime) / 1000; // زمان سپری‌شده (ثانیه)
                        let loaded = e.loaded;
                        let total = e.total;
                        let percent = Math.round((loaded / total) * 100);

                        progressBar.css('width', percent + '%');
                        progressPercent.text(percent + '%');

                        // محاسبه سرعت آپلود (بایت در ثانیه)
                        let speed = loaded / elapsed;
                        let remainingBytes = total - loaded;
                        let remainingSeconds = Math.round(remainingBytes / speed); // زمان باقی‌مانده بر حسب ثانیه
                        let minutes = Math.floor(remainingSeconds / 60);
                        let seconds = remainingSeconds % 60;

                        timeRemaining.text('زمان باقی مانده: ' + minutes + ' دقیقه ' + seconds + ' ثانیه');
                    }
                };
            }
            return myXhr;
        },
        beforeSend: function() {
            $('#' + formId + '-dimmer').dimmer('show');
            $("button[type=submit]").attr("disabled", true);
            progressWrapper.show();
            progressBar.css('width', '0%');
            progressPercent.text('0%');
            timeRemaining.text('زمان باقی مانده: 0 دقیقه 0 ثانیه');
        },
        complete: function(responseData) {
            $('#' + formId + '-dimmer').dimmer('hide');
            $("button[type=submit]").attr("disabled", false);

            if (responseData.responseJSON && responseData.responseJSON.status === true) {
                Swal.fire({
                    title: "موفقیت آمیز بود.",
                    text: responseData.responseJSON.message || "عملیات با موفقیت انجام شد.",
                    icon: "success"
                }).then(() => {
                    window.location.reload();
                });
            } else {
                Swal.fire({
                    title: "خطا",
                    text: responseData.responseJSON && responseData.responseJSON.message
                        ? responseData.responseJSON.message
                        : 'خطایی رخ داده است',
                    icon: "error"
                }).then(() => {
                    window.location.reload();
                });
            }
        },
        error: function(xhr) {
            let errorMsg = "خطایی رخ داده است.";
            if (xhr.responseJSON && xhr.responseJSON.errors) {
                errorMsg = Object.values(xhr.responseJSON.errors).map(e => e[0]).join("\n");
            } else if (xhr.responseJSON && xhr.responseJSON.message) {
                errorMsg = xhr.responseJSON.message;
            }

            Swal.fire({
                title: "خطا",
                text: errorMsg,
                icon: "error"
            }).then(() => {
                window.location.reload();
            });
        }
    });
}

 
function cancellation_reception_send(formId, identifier , persianDatePicker = false, extra_data = false) 
{
    event.preventDefault();


    let Form = $('#' + formId);

    var form = $('#' + formId)[0];

    var data = new FormData(form);

    if (persianDatePicker != false) {
        for (let i = 0; i < persianDatePicker.length; i++) {
            let inputId = $('#' + persianDatePicker[i] + '_' + identifier).attr('data-input');
            let attributeType = $('#' + persianDatePicker[i] + '_' + identifier).attr('data-attr');
            let inputValue = $('#' + persianDatePicker[i] + '_' + identifier).attr(attributeType);
            data.append('receive_date', inputValue)
        }
    }
    if (extra_data) {
        for (let i = 0; i < extra_data.length; i++) {
            if (extra_data[i] === 'file_1' || extra_data[i] === 'file_2') {
                data.append(extra_data[i], $('input[name=' + extra_data[i] + '_' + identifier + ']').prop('files')[0]);
            } else {
                data.append(extra_data[i], $('#' + extra_data[i] + '-' + identifier).val())
            }

        }

    }


    let url = Form.attr('action');

 
    
    $.ajax({
            url: url,
            type: 'post',
            data: data,
            contentType: false,
            processData: false,
            beforeSend: function() {
                $('#' + formId + '-dimmer').dimmer('show');
                $("button[type=submit]").attr("disabled", true);
            },
            complete: function(responseData) {
                $('#' + formId + '-dimmer').dimmer('hide');
                if (responseData.responseJSON.status === true) 
                {
                    // $('#finish-result').replaceWith(responseData.responseJSON.view);
                    // var success_message = document.getElementById('success-message');
                    // success_message.removeAttribute('style', 'display:none');
                    // success_message.setAttribute("style", "display: block;");
                    // $('#success-message').html('<i class="close icon"></i><div class="header" >' + responseData.responseJSON.message + '</div>');

                    location.replace("/personnel-section/personnel-processes-not-completed-list")


                } else {
                    var error_message = document.getElementById('error-message');
                    error_message.removeAttribute('style', 'display:none');
                    error_message.setAttribute("style", "display: block;");
                    $('#error-message').html(responseData.responseJSON.message)
                }

            }
        })

}



function Toggle_Collapse_State(Selector) {
    Selector.each(function() {
        if ($(this).closest('li').find('ol').length) {
            if ($(this).attr('status') == 'minus') {
                $(this).attr('status', 'plus');
                $(this).removeClass('fa-minus').removeClass('fa-circle').addClass('fa-plus');
            } else {
                $(this).attr('status', 'minus');
                $(this).removeClass('fa-plus').removeClass('fa-circle').addClass('fa-minus');
            }
        } else {
            $(this).removeClass('fa-plus').removeClass('fa-minus').addClass('fa-circle');
        }
    });
}

function Add_Form(Node, Type) {
   
    var new_type = parseInt(Type) + 1;
    if (Type === '5') {
        var Form = '<li type="' + new_type + '" node="' + Node + '" class="marg-bottom-6">' +
            '<input style="width: 360px;margin-right:2.5em" name="name[]" class="yekan" placeholder="جدید" type="text"/>' +
            '<input name="category_id[]" type="hidden" value="' + Node + '"/>' +
            '</li>';
        return Form;
    } else {
        var Form = '<li type="' + new_type + '"  node="' + Node + '" class="marg-bottom-6">' +
            '<div class="ui action input max-width">' +
            '<div class="ui grey icon button circular collapse-cat" onclick="Collapse($(this))"><i class="expand icon"></i></div>' +
            '<input style="width: 360px" name="name[]" class="yekan text-container" placeholder="جدید" type="text">' +
            '<input name="category_id[]" type="hidden" class="node-container" value="' + Node + '"/>' +
            '<div class="ui blue icon button" onclick="Add_Level($(this))"><i class="level down icon"></i></div>' +
            '</div>' +
            '</li>';
        return Form;
    }

}

function Add_Level(Selector) {
    var Item = Selector.closest('li');
    Item.append(
        '<ol class="marg-top-6 sortable">' + Add_Form(Item.attr('node'), Item.attr('type')) + '</ol>');
    Toggle_Collapse_State(Item.find('.collapse-cat'));

}

function find_relative_personnels(e) {
    var next_field_scrolling = $(e).closest('#select_base_process').next('div').find('#scrolling');
    var id = e.getAttribute('data-value');
    var user_type = e.getAttribute('data-userType')
    $.ajax({
        url: '/' + user_type + '/heat-treatment/base-process/' + id + '/personnels',
        type: 'get',
        complete: function(data) {
            next_field_scrolling[0].innerHTML = data.responseText;
        }
    });
}

function changeValue(field_id) {

    document.getElementById(field_id).value = 0;

    document.getElementById(field_id + '-span').innerText = 'ندارد'


}

function showField(e, field, url, documents_id = false) {
    var data = {}

    data['id'] = $(e).val();

    if (documents_id) {
        for (var i = 0; i < documents_id.length; i++) {
            if (document.getElementById(documents_id[i])){
                data[documents_id[i]] = document.getElementById(documents_id[i]).value;
            }
        }
    }

    $.ajax({
        url: url,
        type: 'get',
        data: data,
        complete: function(data) {
            document.getElementById(field).innerHTML = data.responseText
        }
    });
}

function setValue(inputs, url) {

    $.ajax({
        url: url,
        type: 'get',
        complete: function(data) {

            for (var i = 0; i < inputs.length; i++) {
                document.getElementById(inputs[i]).value = data.responseJSON[inputs[i]];
            }

        }
    });
}

function get_part_request_mains(url) {
    document.getElementById('select_part_request_main').innerHTML = '';
    $.ajax({
        url: url,
        type: 'get',
        complete: function(data) {
            document.getElementById('part_request_main_lable').innerText = "انتخاب مرحله سفارش";

            data.responseJSON['part_request_mains'].forEach(function(item) {
                if (item.part) {
                    $('#select_part_request_main').append(
                        '<div data-value=' + item.id + ' class="item" onclick="get_teeth(' + item.id + ')" >' + item.part.name + '-' + item.process.name + '</div>'
                    )
                } else {
                    $('#select_part_request_main').append(
                        '<div data-value=' + item.id + ' class="item" onclick="get_teeth(' + item.id + ')"  >' + item.unit_name.name + '-' + item.process.name + '</div>'
                    )
                }

            });
        }
    });
}


function get_teeth(id) {
    $.ajax({
        url: '/admin/heat-treatment/get-teeth/' + id,
        type: 'get',
        complete: function(data) {
            data.responseJSON.forEach(function(item) {
                $('select[id=select_teeth]').append(
                    new Option(item, item)
                )
            })
        }
    });
}

function addMuliSelect(view, appended_div, className) {
    var multi_select = $("div[class*=" + className + "]").length;
    var selected_teeth = JSON.parse("[" + document.getElementById('selected_teeth').value + "]");

    $.ajax({
        url: '/get_multi_select_view/' + view + '/' + multi_select,
        type: 'get',
        data: {
            'teeth': selected_teeth,
        },
        complete: function(data) {
            $('#' + appended_div).append(data.responseText)
        }
    });
}


function check_upper_jaw() {

    var teeth = [
        '11', '12', '13', '14', '15', '16', '17', '18', '21', '22', '23', '24', '25', '26', '27',
        '28'
    ]

    for (var i = 0; i < teeth.length; i++) {


        id = teeth[i];

        var selected_teeth = document.getElementById('selected_teeth').value;

        if (selected_teeth === "") {
            selected_teeth = id
        } else {
            selected_teeth = selected_teeth + ',' + id
        }
        document.getElementById('selected_teeth').value = selected_teeth

        var maphilight = JSON.parse($("[data-id=" + id + "]").attr('data-maphilight'));

        maphilight.alwaysOn = !maphilight.alwaysOn;
        $("[data-id=" + id + "]").attr('data-maphilight', JSON.stringify(maphilight));

        if (maphilight.alwaysOn) {
            $('#add-form').append(
                "<input type='hidden' name='tooths[]' value='" + $("[data-id=" + id + "]").attr('data-id') + "'>");

            $('select[id=multi_pontic_select]').append(
                new Option(id, id)
            )

            $('select[name=multi_bridge_select]').append(
                new Option(id, id)
            )

        } else {
            console.log("r4");
            removeNumberFromHidden('#selected_teeth', id);
            // $('input[value=' + id + '][type=hidden]').remove();

            selected_teeth = selected_teeth.replace(',' + id, '')
            selected_teeth = selected_teeth.replace(id + ',', '')

            document.getElementById('selected_teeth').value = selected_teeth

            $(".multi_pontic_select option[value=" + id + "]").remove();
            $(".multi_bridge_select option[value=" + id + "]").remove();

        }


        var data = $("[data-id=" + id + "]").mouseout().data('maphilight') || {};
        data.alwaysOn = !data.alwaysOn;
        $("[data-id=" + id + "]").data('maphilight', data).trigger('alwaysOn.maphilight');
    }
}


function check_bottom_jaw() {

    var teeth = [
        '31', '32', '33', '34', '35', '36', '37', '38', '41', '42', '43', '44', '45', '46', '47',
        '48'
    ]

    for (var i = 0; i < teeth.length; i++) {

        id = teeth[i];

        var selected_teeth = document.getElementById('selected_teeth').value;

        if (selected_teeth === "") {
            selected_teeth = id
        } else {
            selected_teeth = selected_teeth + ',' + id
        }

        document.getElementById('selected_teeth').value = selected_teeth


        var maphilight = JSON.parse($("[data-id=" + id + "]").attr('data-maphilight'));

        maphilight.alwaysOn = !maphilight.alwaysOn;

        $("[data-id=" + id + "]").attr('data-maphilight', JSON.stringify(maphilight));

        if (maphilight.alwaysOn) {
            $('#add-form').append(
                "<input type='hidden' name='tooths[]' value='" + $("[data-id=" + id + "]").attr('data-id') + "'>");

            $('select[class=multi_pontic_select]').append(
                new Option(id, id)
            )

            $('select[name=multi_bridge_select]').append(
                new Option(id, id)
            )

        } else {
            console.log("r5");
            removeNumberFromHidden('#selected_teeth', id);
            // $('input[value=' + id + '][type=hidden]').remove();

            selected_teeth = selected_teeth.replace(',' + id, '')
            selected_teeth = selected_teeth.replace(id + ',', '')

            document.getElementById('selected_teeth').value = selected_teeth

            $(".multi_pontic_select option[value=" + id + "]").remove();
            $(".multi_bridge_select option[value=" + id + "]").remove();

        }

        var data = $("[data-id=" + id + "]").mouseout().data('maphilight') || {};

        data.alwaysOn = !data.alwaysOn;

        $("[data-id=" + id + "]").data('maphilight', data).trigger('alwaysOn.maphilight');
    }
}


function changeChecked(e, nextCheckbox) {
    if ($(e).prop('checked') === true) {
        $('#' + nextCheckbox).prop('checked', false);
    }
}

function hideNotification(e) {
    $(e).parent().css({
        "display": "none"
    });
}

function getMatch(a, b) {
    var matches = [];

    for (var i = 0; i < a.length; i++) {
        for (var e = 0; e < b.length; e++) {
            if (parseInt(a[i]) === parseInt(b[e])) matches.push(parseInt(a[i]));
        }
    }
    return matches;
}

function removeTeeth(e, type) {
    var selected_teeth = document.getElementById('selected_teeth').value;
    var selected_teeth_arr = JSON.parse("[" + selected_teeth + "]");
    var teeth = $(e).val();

    const same_elements = getMatch(selected_teeth_arr, teeth);
    for (var i = 0; i < same_elements.length; i++) {
        selected_teeth = selected_teeth.replace(',' + same_elements[i], '')
        selected_teeth = selected_teeth.replace(same_elements[i] + ',', '')
        document.getElementById('selected_teeth').value = selected_teeth
        if (type === 'pontic') {
            $(".multi_pontic_select option[value=" + same_elements[i] + "]").remove();
        } else if (type === 'bridge') {
            $(".multi_bridge_select option[value=" + same_elements[i] + "]").remove();
        }
    }
}

function btn_set_number_for_service(e, that) {
    e.preventDefault();


    $('.show-msg-for-type_service-price').html('');

    var that1 = $(that);

    var number = that1.prev().prev().val().trim().replace('.', '').replace('-', '');
    var number1 = that1.prev().val().trim().replace('.', '').replace('-', '');

    if (number.toString().length === 0) {
        $('.show-msg-for-type_service-price').html('لطفا یک مقدار وارد کنید');
        return;
    }

    if (number1.toString().length == 0 || number1 == 0) {
        number1 = 0;
    }

    var data = {
        '_token': $('meta[name="csrf-token"]').attr('content'),
        'price': [number],
        'part_id': $('[name="part_id"]').val(),
        'client_id': [$('[name="client_id"]').val()],
        'model_name':  $('[name="model_name"]').val() ,
        'pontic_price': [number1]
    }

    $.ajax({
        url: '/admin/heat-treatment/part-pricing2',
        data: data,
        type: 'post',
        success: function(data) {

            if ($('#counter_added_price_pricing').length != 0) {
                $('#counter_added_price_pricing').val(parseInt($('#counter_added_price_pricing').val()) + 1)
            }

            $('[name="part_id"]').trigger('change');


            $("#part_price_id").text(number.replace(",",""));

            var counter_teeth = $('.counter-input-number-teeth').length;
            var price = $('#part_price_id').text();
            
            $('#tooth_count_res').text(counter_teeth);
            $('#part_price_res').text(new Intl.NumberFormat('en-GB').format(price));
            $('#amout_all_res').text(new Intl.NumberFormat('en-GB').format(counter_teeth * price));
        },
        error: function(xhr, status, error) {

        }
    });
}


function increaseValue(el) 
{

    var input = $(el).parent().find('input')
    
    if(input.attr('max')) { max = input.attr('max') }else{max = 30}

    var value = parseInt( input.val()  , 10);
    if(value < max )
    {
        value = isNaN(value) ? 0 : value;
        value++;
        input.val(value)
    }
}

function decreaseValue(el) 
{
    var input = $(el).parent().find('input')

    if(input.attr('min')) { min = input.attr('min') }else{min = 1}

    var value = parseInt(input.val(), 10);
    if( value > min )
    {
        value = isNaN(value) ? 0 : value;
        value < 1 ? value = 1 : '';
        value--;
        input.val(value);
    }
}





function createUser()
 { 
     
     var alert = $('#alert-message-product-added-user');
     
     $.ajax({
         url:  '/admin/users',
         type: 'POST',
         data : $('#add-user-form').serialize(),
         success: function(result) 
         {
             if(result.status == 200)
             {

                 alert.removeClass('d-none');
                 alert.removeClass('alert-danger');
                 alert.addClass('alert-success');
                 alert.text(result.message);
                 $('#search_client_name').parent().prev().html(result.client.name);
                 $('#search_client_name').parent().prev().prev().prev().val(result.client.id);
                 $('#search_client_name').prepend('<div onclick="loadData('+ result.client.id +')" data-value="'+result.client.id+'" class="item font-weight-bold  active selected">'+result.client.name+'</div>')
                 $('#add-user-form').trigger("reset");
                 $("#add_user").modal('hide');
                
                retriveData('/users-of-client/'+result.client.id+'/web.layouts.client-subcategories','doctors_container','add-form-dimmer');
                retriveData('/units/web.layouts.unit-field','unit-fields','add-form-dimmer');
                retriveData('/parts/web.layouts.part-field','part-fields','add-form-dimmer');
                show_notes(result.client.id);

             }
             else
             {
                 alert.removeClass('d-none');
                 alert.addClass('alert-danger');
                 alert.html(result.message);
                 
                 
             }

         }
     });

 }

     
 function add_user() 
 {
     
     var alert = $('#alert-message-product-added-user');
     
     $('#add-user-form')[0].reset();

     $('#clinic__client_select').dropdown('clear');

     alert.addClass('d-none');

     $("#add_user").modal('show'); 
 }



function add_to_card(group , id)
{    
    $.ajaxSetup({
        headers: {
           'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content')
        }
     });
    $.ajax({
            url: '/card-manage',
            data: {
                "record": id,
                "groupName" : group,
                },
            type: 'post',
        success: function(response) {},
        complete: function(data) {
            if (data.responseJSON) {
                var status = data.responseJSON['status'];
                if (status === 200) {
                    //window.location.reload();
                } else {
                
                }
            } else {
               // window.location.reload();
            }
        }
    });
}


function removeNumberFromHidden(inputSelector, numberToRemove) {
    $(inputSelector).val(function(_, currentVal) {
        if (!currentVal) return '';
        var nums = currentVal.split(',');
        nums = $.grep(nums, function(n) {
            return n.trim() !== numberToRemove.toString();
        });
        return nums.join(',');
    });
}






