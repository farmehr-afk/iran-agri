// Initialize persian datepicker
persianDate.toLocale('en');

//=============================================

$(".has-persian-datepicker").each(function () {
    var $input = $(this);
    var hasValue = $input.val().trim() !== "";

    $input.pDatepicker({
        format: "YYYY-MM-DD",
        initialValue: hasValue,
        onSelect: function (unix) {
            let val = new persianDate(unix).toLocale("en").format("YYYY-MM-DD");
            $input.val(val);
            $input.attr('data-jdate',val);
            $input.attr('data-date',val);
            $input.attr('data-gdate',toGregorian(val));

            let id = $input.attr('id');
            if(id != "" && id !=undefined){
                let santizeId = id.replaceAll("selector" ,'input');
                $("#"+santizeId).val(val);
            }
            
        },
    });
});

//=============================================

let convDate;
$(document).ready(function(){
    $(".has-persian-datepicker").each(function () {
        convDate = convertPersianToEnglish($(this).val());
        $(this).val(convDate);

        let id = $(this).attr('id');
        if(id != "" && id !=undefined){
            let santizeId = id.replaceAll("selector" ,'input');
            $("#"+santizeId).val(convDate);
        }
    });
});

//=============================================

function convertPersianToEnglish(str) {
    const persian = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const arabic = ['٩', '٨', '٧', '٦', '٥', '٤', '٣', '٢', '١', '٠'];
    const num = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    let convertedPersianNums = str;
    for (let i = 0; i < persian.length; i++) {
        convertedPersianNums = convertedPersianNums.replace(new RegExp(persian[i], 'g'), num[i]);
    }

    let englishNumbersOnly = convertedPersianNums;
    for (let i = 0; i < arabic.length; i++) {
        englishNumbersOnly = englishNumbersOnly.replace(new RegExp(arabic[i], 'g'), num[i]);
    }

    return englishNumbersOnly;
}

//=============================================

function toGregorian(dateTime, seperator = "-", setTime = true) {
    if (dateTime) {
        // dateTime = convertPersianNumberToEnglish(dateTime);
        dateTime = convertPersianToEnglish(dateTime);
        dateTime = dateTime.split(" ");
        var date = dateTime[0];

        // var time = setTime ? " " + (dateTime[1] || new Date().toLocaleTimeString()) : " ";

        var explodedDate = date.split(seperator);
        var jy = parseInt(explodedDate[0]);
        var jm = parseInt(explodedDate[1]);
        var jd = parseInt(explodedDate[2]);

        var gy, days;
        if (jy > 979) {
            gy = 1600;
            jy -= 979;
        } else {
            gy = 621;
        }

        days = (365 * jy) + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4) + 78 + jd + (jm < 7 ? (jm - 1) * 31 : ((jm - 7) * 30) + 186);
        gy += 400 * Math.floor(days / 146097);
        days %= 146097;

        if (days > 36524) {
            gy += 100 * Math.floor(--days / 36524);
            days %= 36524;
            if (days >= 365) {
                days++;
            }
        }

        gy += 4 * Math.floor(days / 1461);
        days %= 1461;
        gy += Math.floor((days - 1) / 365);

        if (days > 365) {
            days = (days - 1) % 365;
        }

        var gd = days + 1;
        var daysInMonth = [0, 31, ((gy % 4 == 0 && gy % 100 != 0) || gy % 400 == 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        var gm;
        for (gm = 0; gm < daysInMonth.length; gm++) {
            if (gd <= daysInMonth[gm]) {
                break;
            }
            gd -= daysInMonth[gm];
        }

        gm = gm < 10 ? '0' + gm : gm;
        gd = gd < 10 ? '0' + gd : gd;

        // return gy + '-' + gm + '-' + gd + time;
        return gy + '-' + gm + '-' + gd;
    }

    return;
}



// --- CSS ---
/*
.has-persian-datepicker {
    font-family: Arial, Tahoma, sans-serif !important; 
    direction: ltr; 
}
*/




// --- CSS (برای اطمینان، دوباره اینجا می‌آورم) ---
/*
.has-persian-datepicker {
    font-family: Arial, Tahoma, sans-serif !important; 
    direction: ltr; 
}
*/





// $(".has-persian-datepicker-long").pDatepicker({
//     format: "dddd, DD MMMM YYYY",
//     autoClose: true,
// });

// $(".has-persian-datepicker-unix").pDatepicker({
//     format: "dddd, DD MMMM YYYY",
//     autoClose: true,
//     altField: '#alt-field'
// });

// $(".has-persian-datepicker-year-mode").pDatepicker({
//     format: "YYYY/MM/DD",
//     observer: true,
//     autoClose: true,
//     viewMode: "year",
//     initialValue: false,
// });

// $(".has-time-picker").pDatepicker({
//     onlyTimePicker: true,
//     observer: true,
//     format: "HH:mm:ss",
// });



// $(".has-gregorian-datepicker").pDatepicker({
//     format: "YYYY-MM-DD",
//     observer: true,
//     autoClose: true,
//     calendarType: "gregorian",
//     navigator: {text: {btnNextText: "«", btnPrevText: "»"}},
//     onSelect: function(unix) {
//         var date = new persianDate(unix).toLocale("en").format("YYYY-MM-DD");
//         console.log(date);
//     }
// });


// // Initialize from-to type
// var to, from;
// to = $(".persian-datepicker-to").pDatepicker({
//     format: "YYYY/MM/DD",
//     observer: true,
//     initialValue: false,
//     autoClose: true,
//     onSelect: function (unix) {
//         to.touched = true;
//         if (from && from.options && from.options.maxDate != unix) {
//             var cachedValue = from.getState().selected.unixDate;
//             from.options = {maxDate: unix};
//             if (from.touched) {
//                 from.setDate(cachedValue);
//             }
//         }
//     }
// });
// from = $(".persian-datepicker-from").pDatepicker({
//     format: "YYYY/MM/DD",
//     observer: true,
//     initialValue: false,
//     autoClose: true,
//     onSelect: function (unix) {
//         console.log("now");
//         from.touched = true;
//         if (to && to.options && to.options.minDate != unix) {
//             var cachedValue = to.getState().selected.unixDate;
//             to.options = {minDate: unix};
//             if (to.touched) {
//                 to.setDate(cachedValue);
//             }
//         }
//     }
// });