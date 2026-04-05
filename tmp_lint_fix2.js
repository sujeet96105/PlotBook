const fs = require('fs');
function fix(file, replaces) {
    try {
        let content = fs.readFileSync(file, 'utf8');
        for (const [search, replace] of replaces) {
            content = content.replace(search, replace);
        }
        fs.writeFileSync(file, content);
    } catch (e) { }
}

fix('src/components/EditPlotSheet.tsx', [/ScrollView,\s*/g, '']);
fix('src/data/dbHelpers.ts', [/Note,\s*/g, '']);
fix('src/screens/ColonyDetailScreen.tsx', [/Dimensions,\s*/g, '']);
fix('src/screens/DocumentVaultScreen.tsx', [/ActivityIndicator,\s*/g, '']);
fix('src/screens/LoginScreen.tsx', [/Path\s*}/g, '}']);
fix('src/screens/PartnerManagementScreen.tsx', [/catch \(_error\)/g, 'catch']);

