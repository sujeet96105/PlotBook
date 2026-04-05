const fs = require('fs');

function fix(file, replaces) {
    try {
        let content = fs.readFileSync(file, 'utf8');
        for (const [search, replace] of replaces) {
            if (search instanceof RegExp) {
                content = content.replace(search, replace);
            } else {
                content = content.split(search).join(replace);
            }
        }
        fs.writeFileSync(file, content);
    } catch (e) {
        console.error(file, e.message);
    }
}

fix('src/components/ColonyCard.tsx', [['const soldPercent', '// const soldPercent'], ['soldPercent: Math', '// soldPercent']]);
fix('src/components/DocumentCard.tsx', [['Rect, ', ''], [', Rect', '']]);
fix('src/components/EditPlotSheet.tsx', [['ScrollView, ', ''], [', ScrollView', '']]);
fix('src/components/PlotMapView.tsx', [['BorderRadius, ', ''], [', BorderRadius', '']]);
fix('src/components/StatusBadge.tsx', [['Colors, ', ''], [', Colors', '']]);
fix('src/components/TabBar.tsx', [['BorderRadius, ', ''], [', BorderRadius', '']]);
fix('src/data/dbHelpers.ts', [['Note, ', ''], [', Note', '']]);
fix('src/navigation/BottomTabNavigator.tsx', [['Text, ', ''], [', Text', '']]);
fix('src/navigation/HomeStack.tsx', [['({ navigation }) =>', '({ navigation: _navigation }) =>']]);
fix('src/screens/ColoniesListScreen.tsx', [['BorderRadius, ', ''], [', BorderRadius', '']]);
fix('src/screens/ColonyDetailScreen.tsx', [['Dimensions, ', ''], [', Dimensions', '']]);
fix('src/screens/DocumentVaultScreen.tsx', [['ActivityIndicator, ', ''], [', ActivityIndicator', ''], ['const [loading,', 'const [_loading,']]);
fix('src/screens/HomeScreen.tsx', [['Shadows, ', ''], [', Shadows', '']]);
fix('src/screens/LoginScreen.tsx', [['Path, Rect', 'Path']]);
fix('src/screens/PartnerManagementScreen.tsx', [['Shadows, ', ''], [', Shadows', ''], ['catch (error)', 'catch (_error)']]);
fix('src/screens/PlotDetailScreen.tsx', [['Allotment, ', ''], [', Allotment', '']]);

