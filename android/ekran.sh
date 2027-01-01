#!/usr/bin/env bash
# Deneme sürümünü örnek veriyle açar, her ekranın görüntüsünü alır.
mkdir -p ekran
P=tr.com.alldata.center.deneme
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell pm grant $P android.permission.POST_NOTIFICATIONS
adb shell locale set-app-locales $P --locales tr-TR || true
cek() { sleep "${2:-4}"; adb exec-out screencap -p > "ekran/$1.png"; }
ac() { adb shell am force-stop $P; adb shell am start -W -n $P/tr.com.alldata.center.MainActivity "$@" > /dev/null; }
ac; cek giris 8
ac --es ara deneme; cek kod 5
for i in 0 1 2 3; do ac --ez ornek true --ei sekme $i; cek "sekme$i" 5; done
ac --ez ornek true --ei sekme 1; sleep 4; adb shell input tap 400 800; cek ayrinti 4
adb logcat -d -s AndroidRuntime:E | tail -40 > ekran/hata.txt
adb install -r android/app/build/outputs/apk/release/app-release.apk && adb shell am start -W -n tr.com.alldata.center/.MainActivity; cek yayin 8
exit 0
